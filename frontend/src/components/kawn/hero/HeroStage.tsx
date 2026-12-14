import { Suspense, useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { AdaptiveDpr, MeshReflectorMaterial, Shadow, useGLTF } from '@react-three/drei'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { GlbModel } from './GlbModel'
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

function StageReady({ onReady }: { onReady: () => void }) {
  useEffect(() => onReady(), [onReady])
  return null
}

/* ─────────────────────────── contact ─────────────────────────── */

/**
 * The dark patch where a model meets the podium.
 *
 * The key light casts a real shadow and the podium receives it, but a shadow
 * map at this distance is soft and pale by the time it reaches the floor -
 * accurate, and not enough. What tells the eye something is *standing* on a
 * surface is the tight, dark contact right under it, and that is cheaper to
 * paint than to raytrace. drei's `<Shadow>` is a radial falloff in a shader,
 * so this is one quad and no second pass.
 */
type ShadowMesh = THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>

function Contact({
  position,
  size,
  opacity = 0.75,
  /** 0 is a soft falloff from the very centre; higher holds a solid core. */
  colorStop = 0.22,
  innerRef,
}: {
  position: [number, number, number]
  /** Width and depth in metres. */
  size: [number, number]
  opacity?: number
  colorStop?: number
  innerRef?: React.Ref<ShadowMesh>
}) {
  return (
    <Shadow
      ref={innerRef}
      position={position}
      rotation={[-Math.PI / 2, 0, 0]}
      /* Three scale components, not two: a two-element array is not a vector
         R3F understands, and the patch came out a fraction of its size. */
      scale={[size[0], size[1], 1]}
      color="#000000"
      colorStop={colorStop}
      opacity={opacity}
      renderOrder={2}
    />
  )
}

/**
 * The ambient half of the rig, which is the half that has to know what room
 * it is in.
 *
 * `groundColor` is the light bouncing up off the floor. Hardcoding it to the
 * dark page's teal meant that in light mode the undersides of both exhibits
 * were lit by a floor that was not there — they read as cut out of a
 * different photograph and pasted onto the sand.
 */
function StageLights() {
  const theme = useTheme((s) => s.theme)
  const light = theme === 'light'

  return (
    <>
      <hemisphereLight
        intensity={light ? 1.0 : 0.7}
        color={light ? '#fff6e6' : '#c9c0ab'}
        groundColor={light ? '#cdbfa6' : '#0c3640'}
      />
      <ambientLight intensity={light ? 0.6 : 0.45} color={light ? '#fff4e2' : '#cfe6d8'} />
    </>
  )
}

/* ──────────────────────────── the podium ─────────────────────── */

/**
 * The display stand the exhibits are presented on.
 *
 * Two bare models on nothing read as an asset preview. A lit disc with the
 * car reflected in it reads as a showroom floor, which is the difference
 * between "here is a model" and "here is something for sale" - and it is the
 * cheapest way to get there, because the reflection is the scene drawing
 * itself rather than any new art.
 *
 * Geometry is laid out around y = 0 so nothing has to move: the disc's top
 * face IS the old ground plane the car and the robot already stand on, and
 * the plinth hangs below it.
 */
const PODIUM = {
  /*
   * Big enough for the 4.60 m car and the robot's beat beside it, and not a
   * centimetre more. Every larger value tried (5.6, then 4.5) ran the disc
   * past the edges of the column, and a stand you cannot see the edge of is
   * just a floor.
   */
  radius: 4.2,
  /** How far the plinth drops below the standing surface. */
  drop: 0.2,
}

/**
 * The stand's finish, per theme.
 *
 * The podium used to be one hardcoded set of near-black teals. Against the
 * dark page that read as polished stone; against the light page it read as a
 * hole cut in the paper — a heavy navy blob with two exhibits balanced on it.
 * A stand is a material, and a material changes with the light in the room,
 * so it is specified twice.
 */
const FINISH = {
  dark: {
    face: '#0a2d36',
    plinth: '#072128',
    rim: '#d49b57',
    rimOpacity: 0.42,
    /** The pool of light on the stone, brightest under the exhibits. */
    sheen: '#5fa8b8',
    sheenOpacity: 0.2,
    env: 0.22,
    mix: 0.5,
    metalness: 0.35,
    roughness: 0.8,
  },
  light: {
    /* Warm pale stone from the KAWN sand family, a touch deeper than the
       page so the stand still reads as an object sitting on it. */
    face: '#cdbfa6',
    plinth: '#b8a88c',
    rim: '#a9702a',
    rimOpacity: 0.72,
    sheen: '#fffaf0',
    sheenOpacity: 0.42,
    env: 0.5,
    mix: 0.35,
    metalness: 0.2,
    roughness: 0.62,
  },
} as const

/**
 * A soft radial pool, painted once into a canvas and used as the stand's
 * light.
 *
 * Without it the disc is one flat tone edge to edge, which is what made it
 * read as a sticker rather than as a lit surface. A gradient that is bright
 * under the exhibits and falls away to nothing at the rim is what a spot above
 * a plinth actually does.
 */
function useSheenTexture() {
  return useMemo(() => {
    const size = 256
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = size
    const ctx = canvas.getContext('2d')
    if (!ctx) return null
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
    g.addColorStop(0, 'rgba(255,255,255,1)')
    g.addColorStop(0.45, 'rgba(255,255,255,0.55)')
    g.addColorStop(0.78, 'rgba(255,255,255,0.14)')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, size, size)
    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
  }, [])
}

function Podium() {
  const theme = useTheme((s) => s.theme)
  const f = theme === 'light' ? FINISH.light : FINISH.dark
  const sheen = useSheenTexture()

  return (
    <group>
      {/*
        The reflective face. `mirror` is kept low and the blur high on
        purpose: a true mirror under a hero turns every pixel of bodywork into
        a second, upside-down car competing with the first. What sells the
        floor is a suggestion of the car in it, not a copy.
      */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[PODIUM.radius, 96]} />
        <MeshReflectorMaterial
          /*
           * `depthScale` is deliberately 0. The depth blend fades the
           * reflection by distance and needs a depth buffer with something in
           * it — this canvas is alpha with no ground and no background, so
           * most of that buffer is empty and the blend came back as hard
           * diagonal bands across the whole disc.
           */
          resolution={2048}
          blur={[0, 0]}
          mixBlur={0}
          mixStrength={f.mix}
          depthScale={0}
          mirror={0.08}
          color={f.face}
          metalness={f.metalness}
          roughness={f.roughness}
          envMapIntensity={f.env}
        />
      </mesh>

      {/* The pool of light on the stone. Additive, so it lifts the centre
          without washing the reflection out of it. */}
      {sheen && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
          <circleGeometry args={[PODIUM.radius, 96]} />
          <meshBasicMaterial
            map={sheen}
            color={f.sheen}
            transparent
            opacity={f.sheenOpacity}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      )}

      {/* The rim: one fine bright line, so the stand reads as a made object
          with a machined edge rather than as a hole in the page. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
        <ringGeometry args={[PODIUM.radius - 0.055, PODIUM.radius, 128]} />
        <meshBasicMaterial color={f.rim} transparent opacity={f.rimOpacity} toneMapped={false} depthWrite={false} />
      </mesh>

      {/* A wider, much fainter halo just inside it, which is what stops the
          single line looking drawn on. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]}>
        <ringGeometry args={[PODIUM.radius - 0.42, PODIUM.radius - 0.055, 128]} />
        <meshBasicMaterial color={f.rim} transparent opacity={f.rimOpacity * 0.16} toneMapped={false} depthWrite={false} />
      </mesh>

      {/* The side of the stand. Slightly wider at the base so it reads as a
          plinth catching the key light, not as a disc floating on its edge. */}
      <mesh position={[0, -PODIUM.drop / 2, 0]} receiveShadow>
        <cylinderGeometry args={[PODIUM.radius, PODIUM.radius + 0.16, PODIUM.drop, 96]} />
        <meshStandardMaterial
          color={f.plinth}
          roughness={0.8}
          metalness={0.15}
          envMapIntensity={f.env + 0.08}
        />
      </mesh>
    </group>
  )
}

/* ──────────────────────────── camera ─────────────────────────── */

/** Where the orbit starts and how far it travels across the hero's scroll. */
const ORBIT = {
  /*
   * Aimed at the exhibits, square on.
   *
   * It used to be aimed above and to the left of them, because the headline
   * owned the middle of the frame and the car had to be kept out of it. The
   * stage now has its own half of the hero, so there is nothing to dodge: the
   * shot can be a product shot again, pointed a little over the car's roofline
   * so the podium sits in the lower third rather than on the centre line.
   */
  target: new THREE.Vector3(0, 1.15, 0),
  /** Closer than the old wide shot - the canvas is narrower now, and a hero
      selling something wants the thing large. */
  radius: 13.0,
  startAngle: 0.62,
  /** Radians swept from the top of the hero to the bottom. */
  sweep: 1.25,
  /*
   * A lower, flatter camera than the old one. Three-quarter front at roughly
   * shoulder height is the angle every showroom photograph is taken from; the
   * previous shot looked down on the car from above its roof, which reads as a
   * site plan.
   */
  startHeight: 3.6,
  endHeight: 2.7,
  /** How far the camera closes in across the scroll. */
  dolly: 1.5,
  /*
   * Slides the whole shot sideways within the column, in metres along the
   * camera's own right vector.
   *
   * The stage is not symmetrical any more - the robot always walks to the
   * camera's left - so a camera pointed straight at the car leaves dead space
   * on one side and crops the robot on the other. This recentres the pair
   * without moving either of them, and because it is measured in camera space
   * it holds for every angle of the orbit.
   */
  frameShift: 0.45,
}

const tmpLook = new THREE.Vector3()

const tmpTarget = new THREE.Vector3()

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

    tmpLook.set(
      ORBIT.target.x - Math.sin(angle) * ORBIT.frameShift,
      ORBIT.target.y,
      ORBIT.target.z + Math.cos(angle) * ORBIT.frameShift,
    )
    camera.lookAt(tmpLook)
  })

  return null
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
/**
 * Where on the podium the walk happens, relative to wherever the camera is.
 *
 * A fixed spot cannot work. The shot orbits roughly 71 degrees across the
 * hero, and every fixed position tried - in front of the car, off its left
 * end, out at the podium's edge - was beside the car at one end of that
 * sweep and lined up with it at the other, where the robot then read as
 * standing on the roof.
 *
 * So the walk is placed in the camera's frame instead of the stage's: a
 * constant angle round from wherever the camera is, which puts the robot to
 * its left and nearer to it than the car for the whole orbit, by
 * construction rather than by luck.
 */
const ROBOT_ORBIT = {
  /*
   * Radians round from the camera's own angle. Positive is screen-left.
   *
   * This is a balance, not a maximum. The lead also brings the robot nearer
   * the camera, where it is drawn larger - so too small (0.62) and it covered
   * the car's cabin, too large (1.0) and it walked out of the column
   * altogether. At 0.8 it clears the car's near pod and stays in frame.
   */
  lead: 0.8,
  /** Distance from the stage centre. Plus the walk this must stay well inside
      the podium - at 3.1 the robot reached its rim and looked as though it
      were stepping off the edge. */
  radius: 2.9,
}

function WalkingRobot({ progressRef }: { progressRef: { current: number } }) {
  /** Places the walk on the podium; rotated so its local +X is the tangent. */
  const anchor = useRef<THREE.Group>(null)
  const group = useRef<THREE.Group>(null)
  const contact = useRef<ShadowMesh>(null)
  const facing = useRef(Math.PI / 2)

  useFrame((state, delta) => {
    const node = group.current
    const base = anchor.current
    if (!node || !base) return

    const t = state.clock.elapsedTime
    const phase = (t / robotWalk.period) * Math.PI * 2

    /*
     * Follow the camera round. `phi` is the camera's own azimuth plus the
     * lead, and the anchor is turned by -(phi + 90°) so that everything
     * below - the walk along local X, and the quarter turns that face it -
     * works in exactly the coordinates it was written for.
     */
    const phi = ORBIT.startAngle + progressRef.current * ORBIT.sweep + ROBOT_ORBIT.lead
    base.position.set(
      Math.cos(phi) * ROBOT_ORBIT.radius,
      0,
      Math.sin(phi) * ROBOT_ORBIT.radius,
    )
    base.rotation.y = -(phi + Math.PI / 2)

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
     * The patch follows the walk in X only. It must not inherit the bob - a
     * contact shadow that lifts off the floor with the body is the one
     * mistake that makes a painted one obvious - and it tightens as the robot
     * comes down, which is the cue that sells the step.
     */
    const patch = contact.current
    if (patch) {
      patch.position.x = node.position.x
      const lift = node.position.y / robotWalk.bob
      const tight = 1 - lift * 0.2
      patch.scale.set(tight * 1.4, tight * 1, 1)
      patch.material.opacity = 0.9 - lift * 0.25
    }
  })

  return (
    <group ref={anchor}>
      <Contact innerRef={contact} position={[0, 0.012, 0]} size={[1.4, 1]} opacity={0.9} />
      <group ref={group}>
        <GlbModel model={stageRobot} />
      </group>
    </group>
  )
}

/* ───────────────────────────── stage ─────────────────────────── */

export default function HeroStage({
  progressRef,
  onReady,
}: {
  progressRef: { current: number }
  onReady: () => void
}) {
  return (
    <Canvas
      dpr={[1, 1.7]}
      shadows
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ fov: 38, near: 0.1, far: 120, position: [9.1, 3.6, 6.5] }}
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
      <StageLights />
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
      <directionalLight position={[6, 3.5, -8]} intensity={2.6} color="#d9a85f" />
      <directionalLight position={[8, 2, 6]} intensity={0.9} color="#cfe0d8" />

      <Suspense fallback={null}>
        <StageReady onReady={onReady} />
        <StudioEnvironment />

        {/*
          Both models used to sit on hand-painted radial shadows, because
          there was no ground in the scene for a real one to land on. The
          podium is that ground, so the key light's shadow map does the job
          properly now - and a real shadow tracks the robot's walk and the
          bob in its stride for free, which the painted one had to fake.
        */}
        <Podium />

        {/* Sized off the measured model - the car is 4.60 x 1.24 x 2.27 m at
            its configured fitSize - and deliberately soft-centred: this car
            hovers on pods rather than sitting on wheels, so the gap under it
            shows, and a tight dark core read as a disc painted on the floor
            rather than as shade. */}
        <Contact position={[0, 0.01, 0]} size={[6, 3.2]} opacity={0.45} colorStop={0} />

        <group position={stageCar.position} rotation={stageCar.rotation}>
          <GlbModel model={stageCar} />
        </group>

        <WalkingRobot progressRef={progressRef} />
      </Suspense>

      <PointerTracker />
      <ScrollCamera progressRef={progressRef} />
      <AdaptiveDpr pixelated={false} />
    </Canvas>
  )
}
