import { Suspense, useEffect, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { AdaptiveDpr, Shadow, useGLTF } from '@react-three/drei'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { GlbModel } from '../../art/house/GlbModel'
import { robotWalk, stageCar, stageModels, stageRobot } from './stageConfig'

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
  const facing = useRef(Math.PI / 2)

  useFrame((state, delta) => {
    const node = group.current
    if (!node) return

    const t = state.clock.elapsedTime
    const phase = (t / robotWalk.period) * Math.PI * 2

    node.position.x = Math.sin(phase) * robotWalk.span

    // How fast it is travelling: 0 at the turns, 1 mid-stride. The bob and the
    // lean both scale by this, which is what stops it bouncing on the spot.
    const speed = Math.abs(Math.cos(phase))
    node.position.y =
      Math.abs(Math.sin(t * Math.PI * robotWalk.cadence)) * robotWalk.bob * speed

    /*
     * Facing. The model looks along +Z at a rotation of zero, so +X is a
     * quarter turn and -X is a quarter turn the other way. Damped towards the
     * target rather than set, and frame-rate independent, so the turn looks
     * like a turn on any refresh rate.
     */
    const target = Math.cos(phase) >= 0 ? Math.PI / 2 : -Math.PI / 2
    facing.current = THREE.MathUtils.lerp(facing.current, target, 1 - Math.pow(0.02, delta))
    node.rotation.y = facing.current
    // A touch of lean into the direction of travel.
    node.rotation.z = -Math.cos(phase) * 0.03

    /*
     * The shadow tracks the walk in X only. It must not inherit the bob - a
     * shadow that lifts off the floor with the body is the one mistake that
     * makes a fake shadow obvious - and it tightens as the robot comes down,
     * which is the cue that sells contact.
     */
    const blob = shadow.current
    if (blob) {
      blob.position.x = node.position.x
      const lift = node.position.y / robotWalk.bob
      const tight = 1 - lift * 0.18
      blob.scale.set(tight * 2.4, tight * 1.5, 1)
      blob.material.opacity = 0.95 - lift * 0.25
    }
  })

  return (
    <group position={stageRobot.position}>
      <ShadowBlob innerRef={shadow} position={[0, 0.012, 0]} size={[2.4, 1.5]} />
      <group ref={group}>
        <GlbModel model={stageRobot} />
      </group>
    </group>
  )
}

/* ──────────────────────────── camera ─────────────────────────── */

/** Where the orbit starts and how far it travels across the hero's scroll. */
const ORBIT = {
  /*
   * Aimed *above* the exhibits, not at them.
   *
   * The headline owns the middle of the frame. Pointing the camera at the car
   * put the car behind the word "now"; lifting the look-point a metre and a
   * half over it drops the whole group into the lower third, where there is
   * nothing but the sub-head and clear space. Nothing else about the shot
   * needed to change.
   */
  target: new THREE.Vector3(0, 1.5, 0.4),
  /**
   * Added to the target to get the point the camera actually *looks* at,
   * while it still orbits the target itself.
   *
   * Aiming left of the exhibits and above them pushes the pair into the lower
   * right of the frame, which is the only quarter the headline, the sub-head
   * and the buttons all leave alone. Panning like this rather than moving the
   * objects keeps the orbit centred on them, so they do not swing in and out
   * of shot as the camera comes round.
   *
   * It is faded out across the scroll - see `recentre`. Held at full strength
   * the whole way down, the same angular pan threw the pair off the bottom
   * corner as the camera closed in, and the hero ended on an empty frame.
   */
  lookOffset: new THREE.Vector3(-3.8, 1.12, 0),
  /**
   * How much of the pan survives at the bottom of the hero.
   *
   * The copy has faded out by about a third of the way down, so from there on
   * there is nothing to make room for: the pan unwinds and the exhibits drift
   * back to the middle of the frame as the camera comes round to them.
   */
  recentre: 0.12,
  radius: 12.6,
  startAngle: 0.62,
  /** Radians swept from the top of the hero to the bottom. */
  sweep: 1.25,
  startHeight: 4.1,
  /*
   * Not much lower than it starts. The robot stands 2.1 m and walks nearer the
   * camera than the car does, so a camera that drops to eye level pushes its
   * feet off the bottom of the frame as the shot closes in.
   */
  endHeight: 3.2,
  /** How far the camera closes in across the scroll. */
  dolly: 2.6,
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

export default function HeroStage({
  progressRef,
}: {
  progressRef: { current: number }
}) {
  return (
    <Canvas
      dpr={[1, 1.7]}
      shadows
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ fov: 40, near: 0.1, far: 120, position: [10.2, 4.1, 7.7] }}
      style={{ pointerEvents: 'none', background: 'transparent' }}
    >
      {/*
        Exhibition lighting, not daylight: a cool key three-quarters front, a
        low fill so the shadow side does not go solid, and a lime rim from
        behind. The lime is the only saturated light in the scene, which is
        what ties two bare objects to the page they are standing on.
      */}
      {/* Lit harder than the old night scene: there are no glowing windows
          and no lit garden left to carry it, so the key and the fill are now
          doing all of the work on two fairly dark-bodied models. */}
      <hemisphereLight intensity={0.7} color="#9fc4ae" groundColor="#0b2117" />
      <ambientLight intensity={0.45} color="#cfe6d8" />
      <directionalLight
        position={[-7, 8, 7]}
        intensity={3.4}
        color="#eef8f1"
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
      <directionalLight position={[6, 3.5, -8]} intensity={2.6} color="#d6f84c" />
      <directionalLight position={[8, 2, 6]} intensity={0.9} color="#bcd8e8" />

      <Suspense fallback={null}>
        <StudioEnvironment />

        {/*
          The shadows are the only thing anchoring any of this: there is no
          ground plane left for a real shadow to fall on, so these two patches
          *are* the floor. Without them both models simply hang in the page.
        */}
        {/* Sized off the measured models: the car is 4.60 x 1.24 x 2.27 m at
            its configured fitSize, so its shadow is a little wider than its
            own footprint, which is what a soft overhead key would cast. */}
        <ShadowBlob position={[0, 0.01, 0]} size={[6.6, 3.6]} opacity={0.95} />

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
