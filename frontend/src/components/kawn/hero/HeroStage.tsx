import { Suspense, useEffect, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { AdaptiveDpr, Shadow, useGLTF } from '@react-three/drei'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { GlbModel } from '../../art/house/GlbModel'
import { robotWalk, stageCar, stageModels, stageRobot } from './stageConfig'
import { useTheme } from '../../../store'

/**
 * The hero's 3D stage: the car, and the robot walking beside it.
 *
 * There was a house here, with a garden, a drive and a lit facade. It is gone
 * on purpose. Two objects on an empty ground read as an exhibition - which is
 * what the page says it is - where a building read as an architectural render
 * that happened to have products parked in it.
 *
 * Nothing sets `scene.background` or fog any more, and the canvas is alpha, so
 * what sits behind the exhibits is the page's own green. That is the point:
 * the stage is the page, not a picture of somewhere else.
 *
 * The camera is driven by the hero's own scroll progress. That value arrives
 * in a ref and is read inside `useFrame`, so a full scroll costs zero React
 * renders; routing it through state would re-render the whole scene on every
 * wheel tick.
 */

stageModels.forEach((model) => useGLTF.preload(model.src))

/* ─────────────────────────── pointer ─────────────────────────── */

/** One listener for the whole stage, shared by the camera. */
const pointer = { x: 0, y: 0 }
const smoothed = { x: 0, y: 0 }

function PointerTracker() {
  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      pointer.x = (event.clientX / window.innerWidth - 0.5) * 2
      pointer.y = (event.clientY / window.innerHeight - 0.5) * 2
    }
    const onLeave = () => {
      pointer.x = 0
      pointer.y = 0
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  useFrame((_, delta) => {
    const k = 1 - Math.pow(0.0025, delta)
    smoothed.x += (pointer.x - smoothed.x) * k
    smoothed.y += (pointer.y - smoothed.y) * k
  })

  return null
}

/* ────────────────────────── environment ──────────────────────── */

/**
 * Image-based lighting from three's procedural room, generated on the GPU.
 *
 * The car is metal, and metal with nothing to reflect reads as flat paint.
 * With the house and its sky gone this is the only thing left putting
 * highlights on the bodywork, so it is turned up from what the old scene
 * needed. It costs no download, unlike drei's `<Environment preset>`, which
 * fetches an HDR from a CDN.
 */
function StudioEnvironment({ intensity = 1.15 }: { intensity?: number }) {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl)
    const target = pmrem.fromScene(new RoomEnvironment(), 0.04)

    scene.environment = target.texture
    scene.environmentIntensity = intensity

    return () => {
      scene.environment = null
      target.texture.dispose()
      pmrem.dispose()
    }
  }, [gl, scene, intensity])

  return null
}

/* ──────────────────────────── the ground ─────────────────────── */

/**
 * A painted shadow under each exhibit.
 *
 * There is no ground plane in this scene, so there is nothing for a real
 * shadow to land on - these two patches *are* the floor, and without them both
 * models simply hang in the page.
 *
 * drei's `<ContactShadows>` went in first and rendered nothing at all:
 * verified at full opacity, with the plane itself proved to be in frame by
 * swapping its material for flat red. `<Shadow>` is the right tool anyway - it
 * is a radial falloff in a shader rather than a depth pass, which is all a
 * single object standing on nothing ever needed.
 */
/** The exact mesh drei's `<Shadow>` is, which its ref has to be typed as. */
type ShadowMesh = THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>

function ShadowBlob({
  position,
  size,
  opacity = 0.9,
  innerRef,
}: {
  position: [number, number, number]
  /** Width and depth in metres. */
  size: [number, number]
  opacity?: number
  innerRef?: React.Ref<ShadowMesh>
}) {
  return (
    <Shadow
      ref={innerRef}
      position={position}
      rotation={[-Math.PI / 2, 0, 0]}
      /* Three scale components, not two: a two-element array is not a vector
         R3F understands, and the shadow came out a fraction of its size. */
      scale={[size[0], size[1], 1]}
      color="#000000"
      colorStop={0.28}
      opacity={opacity}
      renderOrder={-1}
    />
  )
}

/* ──────────────────────────── the walk ───────────────────────── */

/**
 * The robot, pacing the length of the car.
 *
 * The file ships exactly one animation clip, so the clip cannot be the walk -
 * it plays regardless, and the travel is driven here instead. Three things
 * make it read as walking rather than sliding:
 *
 *  1. **Position is a sine.** It eases to a stop at each end instead of
 *     reversing at full speed.
 *  2. **It turns to face where it is going**, damped, so the turn takes about
 *     a second rather than snapping through 180 degrees in a single frame.
 *  3. **A small vertical bob**, scaled by how fast it is actually moving, so
 *     the bob stops while it is turning around.
 *
 * All of it runs on refs inside `useFrame`: no state, so no React render.
 */
function WalkingRobot() {
  const group = useRef<THREE.Group>(null)
  const shadow = useRef<ShadowMesh>(null)
  const angleRef = useRef(0)
  const strideRef = useRef(0)

  useFrame((_, rawDelta) => {
    const node = group.current
    if (!node) return

    const dt = Math.min(rawDelta, 0.05)
    const TAU = Math.PI * 2
    angleRef.current = (angleRef.current + (dt * TAU) / robotWalk.period) % TAU
    strideRef.current += dt * Math.PI * robotWalk.cadence

    const angle = angleRef.current
    const r = robotWalk.radius
    const x = Math.cos(angle) * r
    const z = Math.sin(angle) * r
    const lift = Math.abs(Math.sin(strideRef.current)) * (robotWalk.bob * 0.45)

    // Grounded on the platform surface (y = -0.015) with subtle natural stride
    node.position.set(x, -0.014 + lift, z)

    // Face tangent to the circular perimeter (+Z is forward for robot.glb)
    const vx = -Math.sin(angle)
    const vz = Math.cos(angle)
    node.rotation.y = Math.atan2(vx, vz)
    node.rotation.z = -0.02

    const blob = shadow.current
    if (blob) {
      blob.position.x = x
      blob.position.z = z
      const tight = 1 - (lift / Math.max(robotWalk.bob * 0.45, 0.001)) * 0.14
      blob.scale.set(tight * 2.1, tight * 1.35, 1)
      blob.material.opacity = 0.92 - (lift / Math.max(robotWalk.bob * 0.45, 0.001)) * 0.2
    }
  })

  return (
    <group>
      <ShadowBlob innerRef={shadow} position={[robotWalk.radius, -0.01, 0]} size={[2.1, 1.35]} />
      <group ref={group}>
        <GlbModel model={stageRobot} />
      </group>
    </group>
  )
}

/* ──────────────────────────── camera ─────────────────────────── */

/** Where the orbit starts and how far it travels across the hero's scroll. */
const ORBIT = {
  target: new THREE.Vector3(0, 0.55, 0),
  lookOffset: new THREE.Vector3(-5.3, -0.1, 0),
  recentre: 0.22,
  radius: 13.8,
  startAngle: 0.55,
  /** Radians swept from the top of the hero to the bottom. */
  sweep: 1.15,
  startHeight: 3.8,
  endHeight: 3.1,
  /** How far the camera closes in across the scroll. */
  dolly: 2.5,
}

const tmpTarget = new THREE.Vector3()
const tmpLook = new THREE.Vector3()

function ScrollCamera({ progressRef }: { progressRef: { current: number } }) {
  const camera = useThree((s) => s.camera)
  const current = useRef(new THREE.Vector3())
  const first = useRef(true)

  useFrame((state, delta) => {
    const p = progressRef.current
    const t = state.clock.elapsedTime

    // Scroll sets the angle; the pointer and a slow idle add a little on top,
    // so the shot is never completely still even at the very top of the page.
    const angle =
      ORBIT.startAngle + p * ORBIT.sweep + smoothed.x * 0.08 + Math.sin(t * 0.1) * 0.025

    const height =
      THREE.MathUtils.lerp(ORBIT.startHeight, ORBIT.endHeight, p) - smoothed.y * 0.28

    // Pulls in as it comes round, so the car grows rather than only turning.
    const radius = ORBIT.radius - p * ORBIT.dolly

    tmpTarget.set(
      ORBIT.target.x + Math.cos(angle) * radius,
      height,
      ORBIT.target.z + Math.sin(angle) * radius,
    )

    if (first.current) {
      current.current.copy(tmpTarget)
      first.current = false
    } else {
      // Frame-rate independent damping: the camera eases after the scrollbar
      // rather than tracking it exactly, which is what makes it feel filmed.
      current.current.lerp(tmpTarget, 1 - Math.pow(0.002, delta))
    }

    camera.position.copy(current.current)

    // The pan unwinds as the copy fades, so the shot ends on the exhibits
    // rather than on the empty half of the frame they were making room for.
    tmpLook
      .copy(ORBIT.target)
      .addScaledVector(ORBIT.lookOffset, THREE.MathUtils.lerp(1, ORBIT.recentre, p))
    camera.lookAt(tmpLook)
  })

  return null
}

/* ───────────────────────────── stage ─────────────────────────── */

function ExhibitionPlatform({ isLight }: { isLight: boolean }) {
  const discColor = isLight ? '#c8cad6' : '#1b1a34'
  const outerRing = isLight ? '#5e5299' : '#eef0f8'
  const innerRing = isLight ? '#7c6bc4' : '#9b8ae6'

  return (
    <group position={[0, -0.015, 0]}>
      {/* Main turntable disc */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[4.25, 96]} />
        <meshStandardMaterial
          color={discColor}
          metalness={isLight ? 0.35 : 0.72}
          roughness={isLight ? 0.55 : 0.38}
          transparent
          opacity={isLight ? 0.72 : 0.88}
        />
      </mesh>
      {/* Subtle outer rim glow ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
        <ringGeometry args={[4.17, 4.25, 96]} />
        <meshBasicMaterial color={outerRing} transparent opacity={0.92} toneMapped={false} />
      </mesh>
      {/* Soft inner path ring where the robot walks along the edge */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]}>
        <ringGeometry args={[3.82, 3.88, 96]} />
        <meshBasicMaterial color={innerRing} transparent opacity={0.4} toneMapped={false} />
      </mesh>
    </group>
  )
}

export default function HeroStage({
  progressRef,
}: {
  progressRef: { current: number }
}) {
  const theme = useTheme((s) => s.theme)
  const isLight = theme === 'light'

  return (
    <Canvas
      dpr={[1, 1.5]}
      shadows
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ fov: 40, near: 0.1, far: 120, position: [10.2, 4.1, 7.7] }}
      style={{ pointerEvents: 'none', background: 'transparent' }}
    >
      <hemisphereLight intensity={0.78} color="#e4e7f4" groundColor="#17152f" />
      <ambientLight intensity={0.48} color="#e4e7f4" />
      <directionalLight
        position={[-7, 8, 7]}
        intensity={3.4}
        color="#f8f9fc"
        castShadow
        shadow-mapSize={2048}
        shadow-bias={-0.0006}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-camera-near={0.5}
        shadow-camera-far={34}
      />
      {/* The rim, and a soft kicker opposite the key. */}
      <directionalLight position={[6, 3.5, -8]} intensity={2.6} color="#d2bfff" />
      <directionalLight position={[8, 2, 6]} intensity={0.95} color="#e4e7f4" />

      <Suspense fallback={null}>
        <StudioEnvironment />
        <ExhibitionPlatform isLight={isLight} />

        {/*
          The shadows are the only thing anchoring any of this: there is no
          ground plane left for a real shadow to fall on, so these two patches
          *are* the floor. Without them both models simply hang in the page.
        */}
        {/* Sized off the measured models: the car is 4.60 x 1.24 x 2.27 m at
            its configured fitSize, so its shadow is a little wider than its
            own footprint, which is what a soft overhead key would cast. */}
        <ShadowBlob position={[0, 0.01, 0]} size={[5.8, 3.2]} opacity={0.95} />

        <group position={stageCar.position} rotation={stageCar.rotation}>
          <GlbModel model={stageCar} />
        </group>

        <WalkingRobot />
      </Suspense>

      <PointerTracker />
      <ScrollCamera progressRef={progressRef} />
      <AdaptiveDpr pixelated={false} />
    </Canvas>
  )
}
