import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows } from '@react-three/drei'
import ProductStage from '../art/ProductStage'
import { stageBackground } from '../art/stage'
import ModelLoader from '../exhibition/ModelLoader'
import { Exhibit, StudioLights } from '../exhibition/stageKit'
import { frameExhibit } from '../exhibition/fit'
/** Camera directions only - the distance is solved from the canvas aspect. */
const cameraDirections = {
  hero: [4.8, 2.6, 5.9],
  front: [7.6, 0.5, 0.01],
  side: [0.01, 0.5, 7.6],
  top: [0.01, 7.6, 0.02],
}

/**
 * Frames the exhibit by its own projected silhouette.
 *
 * Re-runs once `bounds` arrives, because until the model has loaded there is
 * nothing to measure and the solver falls back to framing the unit sphere.
 */
function StageCamera({ view, fit, lift, bounds }) {
  const camera = useThree((s) => s.camera)
  const width = useThree((s) => s.size.width)
  const height = useThree((s) => s.size.height)
  useLayoutEffect(() => {
    const cam = camera
    if (!cam.isPerspectiveCamera) return

    // Aspect comes from the canvas, not from the camera: on the first pass the
    // camera's own aspect can still be the default, which would frame a wide
    // hero as if it were square and leave the exhibit sitting small in it.
    frameExhibit({
      cam,
      aspect: height > 0 ? width / height : 1,
      margin: fit,
      direction: cameraDirections[view],
      bounds,
      lift,
    })
  }, [camera, view, fit, lift, width, height, bounds])
  return null
}

/** Slow turntable, the way a showroom plinth turns. */
function Turntable({ enabled, children }) {
  const ref = useRef(null)
  useFrame((_, delta) => {
    if (enabled && ref.current) ref.current.rotation.y += delta * 0.16
  })
  return <group ref={ref}>{children}</group>
}
const prefersReducedMotion = () =>
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
export default function ProductModelPreview({ product, className = '', scene = false, view = 'hero', fit, lift = 0 }) {
  const containerRef = useRef(null)
  const [inView, setInView] = useState(() => typeof IntersectionObserver === 'undefined')
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const [calm] = useState(prefersReducedMotion)
  const [bounds, setBounds] = useState(null)
  const onBounds = useCallback((b) => setBounds(b), [])
  const floor = bounds?.floor ?? -1
  const placeholder = <ProductStage accent={product.accent} loading={!failed && !!product.glbUrl} />
  const markLoaded = useCallback(() => setLoaded(true), [])
  const markFailed = useCallback(() => setFailed(true), [])
  const accent = product.accent
  const margin = fit ?? (scene ? 1.16 : 1.1)

  /*
   * Held still deliberately.
   *
   * r3f re-applies the `camera` prop whenever the object identity changes, in
   * an effect that runs after its children's. Written inline, the literal was
   * new on every render - and the render that mattered was the one caused by
   * the measurement finishing, so the camera was pushed straight back to this
   * placeholder position moments after the fit had solved it. The piece ended
   * up at under half the size it should be, riding high and clipped.
   */
  const initialCamera = useMemo(
    () => ({
      position: cameraDirections[view],
      fov: 38,
      near: 0.1,
      far: 60,
    }),
    [view],
  )
  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    if (typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      rootMargin: '120px',
    })
    observer.observe(container)
    return () => observer.disconnect()
  }, [])
  const showPlaceholder = !inView || !loaded || failed || !product.glbUrl
  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={product.name}
      aria-busy={inView && !loaded && !failed}
      className={`relative h-full w-full overflow-hidden ${className}`}
      style={{
        background: stageBackground(accent),
      }}
    >
      {/* The empty plinth. It stays underneath the canvas rather than being
          swapped out, so the model fades in onto the same stage it was
          promised rather than replacing a picture of a different product. */}
      <div
        className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${showPlaceholder ? 'opacity-100' : 'opacity-0'}`}
      >
        {placeholder}
      </div>

      {inView && !failed && product.glbUrl && (
        <Canvas
          aria-label={`3D model of ${product.name}`}
          fallback={placeholder}
          key={`${product.id}-${view}`}
          camera={initialCamera}
          dpr={[1, scene ? 1.75 : 1.25]}
          gl={{
            alpha: true,
            antialias: scene,
            powerPreference: 'low-power',
            toneMappingExposure: 1.02,
          }}
          className={`absolute inset-0 transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
        >
          <StageCamera view={view} fit={margin} lift={lift} bounds={bounds} />
          <StudioLights accent={accent} />

          <Turntable enabled={scene && !calm}>
            <Exhibit revision={loaded ? 1 : 0} onBounds={onBounds}>
              <ModelLoader product={product} onLoaded={markLoaded} onFallback={markFailed} procedural={false} />
            </Exhibit>
          </Turntable>

          {scene && (
            <ContactShadows
              position={[0, floor - 0.02, 0]}
              scale={4.6}
              opacity={0.62}
              blur={2.8}
              far={2.4}
              resolution={256}
              color="#02080b"
            />
          )}
        </Canvas>
      )}

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background: 'radial-gradient(ellipse 76% 68% at 50% 44%, transparent 38%, rgba(0,0,0,0.46) 100%)',
        }}
      />
    </div>
  )
}
