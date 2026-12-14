import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei'
import { MathUtils, Vector3 } from 'three'
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Maximize2,
  Minimize2,
  RotateCcw,
  RotateCw,
  X,
  ZoomIn,
  ZoomOut,
  Box,
  TriangleAlert,
} from 'lucide-react'
import ErrorBoundary from '../common/ErrorBoundary'
import ProductStage from '../art/ProductStage'
import ModelLoader from './ModelLoader'
import { Exhibit, StudioLights } from './stageKit'
import { frameExhibit } from './fit'
import { VIEWER_FIT, VIEW_DIRECTIONS } from './modelConfig'
const hasWebGL = () => {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

/**
 * Where the three info points sit, derived from the piece's own normalised
 * bounds rather than hand-typed per model.
 *
 * The old table held three positions per `kind`, tuned against whichever GLB
 * was wired up when it was written. Swap the model and the points drifted off
 * into empty space beside it — which is exactly what they were doing. Reading
 * the measured box instead keeps them on the product, whatever it is.
 */
function anchorsFor(bounds) {
  const [hx, hy, hz] = bounds?.half ?? [0.6, 0.6, 0.6]
  return [
    [hx * 0.55, hy * 0.6, hz * 0.55],
    [-hx * 0.62, hy * 0.02, hz * 0.62],
    [hx * 0.38, -hy * 0.58, hz * 0.52],
  ]
}

/**
 * Info points are plain React DOM buttons (not drei <Html>, which re-parents nodes outside React
 * and breaks under StrictMode / unmount). Each frame we project the model-space anchors to screen
 * coordinates and move the buttons with a transform — no React re-renders per frame.
 */
function HotspotProjector({ groupRef, anchors, els, enabled }) {
  const v = useMemo(() => new Vector3(), [])
  useFrame(({ camera, size }) => {
    const g = groupRef.current
    if (!g) return
    g.updateWorldMatrix(true, false)
    els.current.forEach((el, i) => {
      if (!el) return
      const a = anchors[i] ?? anchors[0]
      v.set(a[0], a[1], a[2]).applyMatrix4(g.matrixWorld).project(camera)
      const hidden = !enabled || v.z > 1 || Math.abs(v.x) > 1.15 || Math.abs(v.y) > 1.15
      el.style.visibility = hidden ? 'hidden' : 'visible'
      if (!hidden)
        el.style.transform = `translate3d(${(v.x * 0.5 + 0.5) * size.width}px, ${(-v.y * 0.5 + 0.5) * size.height}px, 0) translate(-50%, -50%)`
    })
  })
  return null
}
function HotspotButton({ label, active, onClick, setRef }) {
  return (
    <button
      ref={setRef}
      type="button"
      onClick={onClick}
      aria-label={`Show details: ${label}`}
      aria-pressed={active}
      style={{
        visibility: 'hidden',
      }}
      className="pointer-events-auto absolute left-0 top-0 flex items-center gap-2 whitespace-nowrap will-change-transform"
    >
      <span className="relative grid h-7 w-7 place-items-center rounded-full border border-neon bg-bg/80">
        <span className="absolute inset-0 animate-[pulse-ring_2s_ease-out_infinite] rounded-full border border-neon" />
        <span className={`h-2.5 w-2.5 rounded-full ${active ? 'bg-white' : 'bg-neon'}`} />
      </span>
      <span
        className={`hidden rounded-lg border px-2.5 py-1 text-xs font-medium backdrop-blur sm:inline ${active ? 'border-neon bg-brand/60 text-ink' : 'border-line bg-bg/80 text-ink/90'}`}
      >
        {label}
      </span>
    </button>
  )
}
function CameraRig({ goal, controlsRef }) {
  const target = useRef(new Vector3())
  const active = useRef(false)
  useEffect(() => {
    if (!goal) return
    target.current.set(...goal.pos)
    active.current = true
  }, [goal])
  useEffect(() => {
    const c = controlsRef.current
    if (!c) return
    const stop = () => {
      active.current = false
    }
    c.addEventListener('start', stop)
    return () => c.removeEventListener('start', stop)
  }, [controlsRef])
  useFrame((_, dt) => {
    const c = controlsRef.current
    if (!active.current || !c) return
    const cam = c.object
    cam.position.lerp(target.current, 1 - Math.pow(0.0008, dt))
    if (cam.position.distanceTo(target.current) < 0.02) active.current = false
    c.update()
  })
  return null
}
/**
 * Frames the exhibit when the canvas is first sized, and again the moment the
 * model has been measured.
 *
 * Two passes because the first one happens before there is anything to
 * measure, so it can only frame the unit sphere the exhibit normalises to -
 * which is the fit that left tall pieces small and riding high. Both happen
 * within the first moments of the page; after that the camera belongs to
 * OrbitControls and re-fitting would yank the view out of wherever the
 * visitor had rotated it to.
 */
function InitialFit({ controlsRef, bounds }) {
  const camera = useThree((s) => s.camera)
  const width = useThree((s) => s.size.width)
  const height = useThree((s) => s.size.height)
  const framed = useRef(false)
  useEffect(() => {
    if (framed.current || width === 0 || height === 0) return
    const cam = camera
    if (!cam.isPerspectiveCamera) return
    // Only stop re-fitting once the real silhouette has been framed.
    if (bounds) framed.current = true
    const target = frameExhibit({
      cam,
      aspect: width / height,
      margin: VIEWER_FIT,
      direction: VIEW_DIRECTIONS.hero,
      bounds,
    })
    const controls = controlsRef.current
    if (controls && target) {
      controls.target.copy(target)
      controls.update()
    }
  }, [camera, width, height, controlsRef, bounds])
  return null
}
function Scene({ product, controlsRef, goal, autoRotate, showHotspots, hotspotEls, onFallback }) {
  const modelRef = useRef(null)
  const [bounds, setBounds] = useState(null)
  const [loaded, setLoaded] = useState(false)
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    invalidate()
  }, [invalidate, product.id])
  const onBounds = useCallback((b) => setBounds(b), [])
  const markLoaded = useCallback(() => setLoaded(true), [])
  const anchors = useMemo(() => anchorsFor(bounds), [bounds])
  const floor = bounds?.floor ?? -1
  return (
    <>
      {/* A clean studio rig. No coloured uplight, no glowing plinth and no
          drifting sparkles: those read as a game menu, and on a product page
          they fight the thing being sold. */}
      <StudioLights accent={product.accent} />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.2} position={[0, 5, -6]} scale={[12, 5, 1]} />
        <Lightformer
          form="rect"
          intensity={1.4}
          position={[-6, 1, 3]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[8, 3, 1]}
          color="#dfeaff"
        />
        <Lightformer
          form="rect"
          intensity={1.0}
          position={[6, 2, 4]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[8, 3, 1]}
          color={product.accent}
        />
        <Lightformer form="ring" intensity={1.4} position={[0, 6, 0]} rotation={[Math.PI / 2, 0, 0]} scale={4} />
      </Environment>

      {/* Measured, not guessed: every product ends up the same size on screen
          and standing on the floor rather than hovering over it. */}
      <group ref={modelRef}>
        <Exhibit revision={loaded ? 1 : 0} onBounds={onBounds}>
          <ModelLoader product={product} onLoaded={markLoaded} onFallback={onFallback} procedural={false} />
        </Exhibit>
      </group>

      {/* The only thing under the piece is its own shadow. */}
      <ContactShadows position={[0, floor - 0.02, 0]} scale={5} opacity={0.5} blur={2.6} far={3} resolution={512} />

      <HotspotProjector groupRef={modelRef} anchors={anchors} els={hotspotEls} enabled={showHotspots} />

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        minDistance={1.6}
        maxDistance={7}
        maxPolarAngle={Math.PI * 0.62}
        autoRotate={autoRotate}
        autoRotateSpeed={0.9}
        target={[0, 0, 0]}
      />
      <InitialFit controlsRef={controlsRef} bounds={bounds} />
      <CameraRig goal={goal} controlsRef={controlsRef} />
    </>
  )
}

/* ───────── viewer shell ───────── */
function ViewerFallback({ product, message }) {
  return (
    <div className="relative h-full w-full">
      <ProductStage accent={product.accent} loading={false} label={product.name} />
      <div className="absolute inset-x-4 bottom-4 flex items-center gap-3 rounded-2xl border border-amber-400/40 bg-bg/85 px-4 py-3 text-sm backdrop-blur">
        <TriangleAlert size={18} className="shrink-0 text-amber-300" />
        {message}
      </div>
    </div>
  )
}
export default function ThreeDViewer({ product, view, onViewChange }) {
  const wrapRef = useRef(null)
  const controlsRef = useRef(null)
  const hotspotEls = useRef([])
  const goalId = useRef(0)
  const [goal, setGoal] = useState(null)
  const [autoRotate, setAutoRotate] = useState(true)
  const [showHotspots, setShowHotspots] = useState(true)
  const [activeIdx, setActiveIdx] = useState(null)
  const [nativeFull, setNativeFull] = useState(false)
  const [pseudoFull, setPseudoFull] = useState(false)
  const [glbFailed, setGlbFailed] = useState(false)
  const [hovering, setHovering] = useState(false)
  const [modeOverride, setModeOverride] = useState(null)
  const webgl = useMemo(() => hasWebGL(), [])
  const isFull = nativeFull || pseudoFull
  const useSketchfab =
    Boolean(product.sketchfabUrl) && (modeOverride?.id === product.id ? modeOverride.sketchfab : true)
  const flyTo = useCallback((pos) => {
    goalId.current += 1
    setGoal({
      pos,
      id: goalId.current,
    })
  }, [])

  /*
   * Swinging to another view keeps however far out the visitor has zoomed:
   * only the direction changes. The old presets carried a baked distance, so
   * every thumbnail click also yanked the zoom back to one fixed value.
   */
  const flyToView = useCallback((k) => {
    const c = controlsRef.current
    const distance = c ? c.object.position.distanceTo(c.target) : VIEWER_FIT * 3
    const d = new Vector3(...VIEW_DIRECTIONS[k]).normalize().multiplyScalar(distance)
    goalId.current += 1
    setGoal({
      pos: [d.x, d.y, d.z],
      id: goalId.current,
    })
  }, [])

  // thumbnails / external view changes move the camera
  useEffect(() => {
    flyToView(view)
  }, [view, flyToView])
  useEffect(() => {
    const onChange = () => setNativeFull(document.fullscreenElement === wrapRef.current)
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])
  useEffect(() => {
    if (!pseudoFull) return
    const onKey = (e) => {
      if (e.key === 'Escape') setPseudoFull(false)
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [pseudoFull])
  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else if (pseudoFull) setPseudoFull(false)
      else if (wrapRef.current?.requestFullscreen) await wrapRef.current.requestFullscreen()
      else setPseudoFull(true)
    } catch {
      setPseudoFull((p) => !p)
    }
  }
  const zoom = (factor) => {
    const c = controlsRef.current
    if (!c) return
    const offset = c.object.position.clone().sub(c.target)
    offset.setLength(MathUtils.clamp(offset.length() * factor, 1.6, 7))
    const p = offset.add(c.target)
    flyTo([p.x, p.y, p.z])
  }
  const reset = () => {
    onViewChange('hero')
    flyToView('hero')
    setActiveIdx(null)
  }
  const hotspots = product.hotspots ?? []
  const active = activeIdx !== null ? hotspots[activeIdx] : undefined
  const tool =
    'grid h-11 w-11 place-items-center rounded-full border border-line bg-bg/70 text-ink backdrop-blur transition hover:border-neon hover:bg-brand/30'
  return (
    <div
      ref={wrapRef}
      onPointerEnter={() => setHovering(true)}
      onPointerLeave={() => setHovering(false)}
      className={`glass glow-border relative overflow-hidden bg-[radial-gradient(ellipse_at_50%_55%,rgba(29,106,116,.35),transparent_70%)] ${isFull ? (pseudoFull ? 'fixed inset-0 z-[60] h-screen rounded-none' : 'h-screen rounded-none') : 'h-[62vh] min-h-[440px] rounded-3xl'}`}
    >
      {product.sketchfabUrl && (
        <div className="absolute left-4 top-4 z-20 flex items-center gap-1 rounded-full border border-line bg-bg/80 p-1 backdrop-blur">
          <button
            type="button"
            onClick={() =>
              setModeOverride({
                id: product.id,
                sketchfab: true,
              })
            }
            className={`rounded-full px-3 py-1 text-xs font-semibold transition ${useSketchfab ? 'bg-brand text-white' : 'text-muted hover:text-white'}`}
          >
            Sketchfab 3D
          </button>
          <button
            type="button"
            onClick={() =>
              setModeOverride({
                id: product.id,
                sketchfab: false,
              })
            }
            className={`rounded-full px-3 py-1 text-xs font-semibold transition ${!useSketchfab ? 'bg-brand text-white' : 'text-muted hover:text-white'}`}
          >
            KAWN Studio
          </button>
        </div>
      )}
      {useSketchfab && product.sketchfabUrl ? (
        <iframe
          title={`${product.name} Sketchfab 3D model`}
          src={product.sketchfabUrl}
          className="h-full w-full border-0"
          allow="autoplay; fullscreen; xr-spatial-tracking"
          allowFullScreen
        />
      ) : webgl ? (
        <ErrorBoundary
          fallback={
            <ViewerFallback
              product={product}
              message="The 3D renderer hit a problem, so a static preview is shown instead."
            />
          }
        >
          <Canvas
            camera={{
              position: [2.4, 1.0, 2.7],
              fov: 38,
              near: 0.05,
              far: 100,
            }}
            dpr={[1, 1.75]}
            gl={{
              antialias: true,
              powerPreference: 'high-performance',
            }}
            aria-label={`Interactive 3D model of ${product.name}`}
          >
            <Suspense fallback={null}>
              <Scene
                product={product}
                controlsRef={controlsRef}
                goal={goal}
                autoRotate={autoRotate && activeIdx === null && !hovering}
                showHotspots={showHotspots}
                hotspotEls={hotspotEls}
                onFallback={() => setGlbFailed(true)}
              />
            </Suspense>
          </Canvas>
        </ErrorBoundary>
      ) : (
        <ViewerFallback
          product={product}
          message="3D isn’t supported on this device or browser (WebGL is unavailable). Showing a static preview."
        />
      )}

      {/* info points (projected from 3D anchors) */}
      {webgl && showHotspots && hotspots.length > 0 && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {hotspots.map((h, i) => (
            <HotspotButton
              key={h.title}
              label={h.title}
              active={activeIdx === i}
              setRef={(el) => {
                hotspotEls.current[i] = el
              }}
              onClick={() => setActiveIdx((cur) => (cur === i ? null : i))}
            />
          ))}
        </div>
      )}

      {/* title */}
      <div className="pointer-events-none absolute left-5 top-5">
        <h2 className="font-display text-2xl font-bold sm:text-3xl">{product.name}</h2>
        <p className="text-sm text-muted">{product.tagline}</p>
      </div>

      {/* top-right */}
      <div className="absolute right-4 top-4 flex items-center gap-2">
        <span className="inline-flex items-center gap-1 rounded-lg border border-electric/60 bg-brand/30 px-2.5 py-1 text-xs font-bold backdrop-blur">
          <Box size={13} />
          3D
        </span>
        <button
          type="button"
          className={tool}
          onClick={toggleFullscreen}
          aria-label={isFull ? 'Exit fullscreen' : 'Enter fullscreen'}
        >
          {isFull ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
        </button>
      </div>

      {/* toolbar */}
      {webgl && (
        <div className="absolute right-4 top-1/2 flex -translate-y-1/2 flex-col gap-2">
          <button
            type="button"
            className={`${tool} ${autoRotate ? 'border-neon bg-brand/30' : ''}`}
            onClick={() => setAutoRotate((a) => !a)}
            aria-pressed={autoRotate}
            aria-label="Toggle auto-rotate"
          >
            <RotateCw size={18} />
          </button>
          <button type="button" className={tool} onClick={() => zoom(0.78)} aria-label="Zoom in">
            <ZoomIn size={18} />
          </button>
          <button type="button" className={tool} onClick={() => zoom(1.28)} aria-label="Zoom out">
            <ZoomOut size={18} />
          </button>
          <button type="button" className={tool} onClick={reset} aria-label="Reset camera">
            <RotateCcw size={18} />
          </button>
          {hotspots.length > 0 && (
            <button
              type="button"
              className={tool}
              onClick={() => {
                setShowHotspots((s) => !s)
                setActiveIdx(null)
              }}
              aria-pressed={showHotspots}
              aria-label={showHotspots ? 'Hide info points' : 'Show info points'}
            >
              {showHotspots ? <Eye size={18} /> : <EyeOff size={18} />}
            </button>
          )}
        </div>
      )}

      {/* hotspot panel */}
      {active && activeIdx !== null && (
        <div
          className="glass glow-border absolute bottom-4 left-4 right-20 max-w-sm rounded-2xl p-4 sm:right-auto"
          role="dialog"
          aria-label={active.title}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="tech-label text-[10px] text-neon">
                Info point {activeIdx + 1}/{hotspots.length}
              </p>
              <h3 className="font-display text-lg font-semibold">{active.title}</h3>
            </div>
            <button
              type="button"
              onClick={() => setActiveIdx(null)}
              aria-label="Close info"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/5 hover:bg-white/10"
            >
              <X size={16} />
            </button>
          </div>
          <p className="mt-2 text-sm text-white/85">{active.body}</p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              aria-label="Previous info point"
              onClick={() => setActiveIdx((activeIdx + hotspots.length - 1) % hotspots.length)}
              className="grid h-8 w-8 place-items-center rounded-full border border-line hover:border-neon"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              aria-label="Next info point"
              onClick={() => setActiveIdx((activeIdx + 1) % hotspots.length)}
              className="grid h-8 w-8 place-items-center rounded-full border border-line hover:border-neon"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}

      {!active && webgl && (
        <p className="pointer-events-none absolute inset-x-0 bottom-4 text-center text-xs text-muted">
          Drag to rotate · Scroll or pinch to zoom
          {hotspots.length > 0 && showHotspots ? ' · Tap a point for details' : ''}
        </p>
      )}
      {glbFailed && (
        <p className="absolute bottom-12 left-4 rounded-lg bg-bg/80 px-3 py-1.5 text-xs text-amber-200">
          The model file couldn’t be loaded. Please try again later.
        </p>
      )}
    </div>
  )
}
