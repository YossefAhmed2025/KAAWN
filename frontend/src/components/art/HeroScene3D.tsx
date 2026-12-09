import { Suspense, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { AdaptiveDpr, ContactShadows, useGLTF } from '@react-three/drei'
import { useTheme } from '../../store'
import { House } from './house/House'
import { Outdoors } from './house/Outdoors'
import { GlbModel } from './house/GlbModel'
import { heroCamera, houseModels } from './house/houseConfig'

/**
 * The KAWN house, as the hero background.
 *
 * Ported from the standalone 3D build. That version drove the camera from
 * scroll across a six-screen tour; here it is a backdrop behind the headline,
 * so the camera makes one slow pass instead. Driving a hero from the scroll
 * bar fights the page - the Exhibition route is where the visitor takes the
 * controls.
 *
 * Loaded lazily by Hero.tsx with the procedural SVG scene as its fallback, so
 * three.js stays out of the first paint and off the critical path.
 */

houseModels.forEach((model) => useGLTF.preload(model.src))

/** One slow orbit for as long as the hero is on screen. */
function DriftingCamera() {
  const camera = useThree((s) => s.camera)
  const origin = useMemo(() => new THREE.Vector3(...heroCamera.position), [])
  const target = useMemo(() => new THREE.Vector3(...heroCamera.target), [])
  const lookAt = useMemo(
    () => new THREE.Vector3(...heroCamera.target).add(new THREE.Vector3(...heroCamera.lookOffset)),
    [],
  )
  const radius = useMemo(() => Math.hypot(origin.x - target.x, origin.z - target.z), [origin, target])
  const baseAngle = useMemo(() => Math.atan2(origin.z - target.z, origin.x - target.x), [origin, target])

  useFrame((state) => {
    const t = (state.clock.elapsedTime / heroCamera.period) * Math.PI * 2
    const angle = baseAngle + Math.sin(t) * heroCamera.drift

    camera.position.set(
      target.x + Math.cos(angle) * radius,
      origin.y + Math.sin(t * 0.7) * 0.35,
      target.z + Math.sin(angle) * radius,
    )
    camera.lookAt(lookAt)
  })

  return null
}

function Lighting({ light }: { light: boolean }) {
  return (
    <>
      {/*
        Dusk in dark mode, late morning in light mode.

        The sun sits low and to the side either way: a light from overhead
        flattens a building, and the long shadows are most of what gives the
        scene its scale.
      */}
      <hemisphereLight
        intensity={light ? 1.3 : 0.95}
        color={light ? '#cfe2ff' : '#2f4f8f'}
        groundColor={light ? '#b9bfc4' : '#10141a'}
      />
      <ambientLight intensity={light ? 0.9 : 0.5} color={light ? '#ffffff' : '#7f97c9'} />
      <directionalLight
        position={[-26, light ? 20 : 9, 16]}
        intensity={light ? 3.2 : 3.4}
        color={light ? '#fff6e6' : '#ffbb6b'}
        castShadow
        shadow-mapSize={1536}
        shadow-bias={-0.0006}
        shadow-camera-left={-34}
        shadow-camera-right={34}
        shadow-camera-top={30}
        shadow-camera-bottom={-22}
        shadow-camera-near={0.5}
        shadow-camera-far={90}
      />
      {/* Counter-light, so the shadow faces are not a flat silhouette. In dark
          mode it carries the project's electric blue. */}
      <directionalLight
        position={[18, 12, -20]}
        intensity={light ? 0.5 : 1.1}
        color={light ? '#dce9ff' : '#2f7fd6'}
      />
    </>
  )
}

function Scene({ light }: { light: boolean }) {
  return (
    <>
      <Lighting light={light} />

      <Suspense fallback={null}>
        <Outdoors light={light} />
        <House light={light} />

        {houseModels.map((model) => {
          const count = model.repeat ?? 1
          const gap = model.repeatGap ?? 0
          const start = -((count - 1) * gap) / 2

          return (
            <group key={model.id} position={model.position} rotation={model.rotation}>
              {Array.from({ length: count }, (_, i) => (
                <group key={i} position={[start + i * gap, 0, 0]}>
                  <GlbModel model={model} />
                </group>
              ))}
            </group>
          )
        })}

        <ContactShadows
          position={[0, 0.02, 2]}
          opacity={light ? 0.38 : 0.34}
          scale={40}
          blur={2.8}
          far={10}
          resolution={512}
          color="#000000"
        />
      </Suspense>

      <DriftingCamera />
      <AdaptiveDpr pixelated={false} />
    </>
  )
}

export default function HeroScene3D({ className = '' }: { className?: string }) {
  const light = useTheme((s) => s.theme) === 'light'
  const hostRef = useRef<HTMLDivElement>(null)

  return (
    <div ref={hostRef} className={`h-full w-full ${className}`}>
      <Canvas
        dpr={[1, 1.7]}
        shadows
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        camera={{
          fov: heroCamera.fov,
          near: 0.1,
          far: 240,
          position: heroCamera.position,
        }}
        // The hero is scenery. Clicks and drags belong to the page behind it.
        style={{ pointerEvents: 'none' }}
      >
        <Scene light={light} />
      </Canvas>
    </div>
  )
}
