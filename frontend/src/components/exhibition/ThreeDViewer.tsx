import { Suspense, useCallback, useEffect, useMemo, useRef, useState, type ComponentRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Float, Lightformer, OrbitControls, Sparkles } from '@react-three/drei'
import { DoubleSide, MathUtils, Vector3, type Group } from 'three'
import { ChevronLeft, ChevronRight, Eye, EyeOff, Maximize2, Minimize2, RotateCcw, RotateCw, X, ZoomIn, ZoomOut, Box, TriangleAlert } from 'lucide-react'
import ErrorBoundary from '../common/ErrorBoundary'
import ProductArt from '../art/ProductArt'
import ModelLoader from './ModelLoader'
import { ANCHORS, MODEL_META, ORBIT_TARGET, VIEW_PRESETS, type ViewKey } from './modelConfig'
import type { ModelKind, Product } from '../../types'

type Controls = ComponentRef<typeof OrbitControls>
type V3 = [number, number, number]
interface Goal { pos: V3; id: number }

const GROUNDED: ModelKind[] = ['house', 'turbine', 'exo', 'robot', 'arm']

const hasWebGL = () => {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch { return false }
}

/* ───────── in-canvas pieces ───────── */
function Platform({ accent }: { accent: string }) {
  return (
    <group position={[0, -1.9, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[3.6, 96]} /><meshStandardMaterial color="#17152f" metalness={0.85} roughness={0.35} /></mesh>
      {[1.4, 2.3, 3.2].map((r, i) => (
        <mesh key={r} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005 * (i + 1), 0]}>
          <ringGeometry args={[r - 0.03, r, 96]} /><meshBasicMaterial color={accent} transparent opacity={0.95 - i * 0.22} toneMapped={false} />
        </mesh>
      ))}
      <mesh position={[0, 2.2, 0]}><cylinderGeometry args={[2.4, 3.0, 4.4, 64, 1, true]} /><meshBasicMaterial color={accent} transparent opacity={0.05} side={DoubleSide} depthWrite={false} /></mesh>
    </group>
  )
}

/**
 * Info points are plain React DOM buttons (not drei <Html>, which re-parents nodes outside React
 * and breaks under StrictMode / unmount). Each frame we project the model-space anchors to screen
 * coordinates and move the buttons with a transform — no React re-renders per frame.
 */
function HotspotProjector({ groupRef, anchors, els, enabled }: {
  groupRef: React.RefObject<Group | null>
  anchors: V3[]
  els: React.RefObject<(HTMLElement | null)[]>
  enabled: boolean
}) {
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
      if (!hidden) el.style.transform = `translate3d(${(v.x * 0.5 + 0.5) * size.width}px, ${(-v.y * 0.5 + 0.5) * size.height}px, 0) translate(-50%, -50%)`
    })
  })
  return null
}

function HotspotButton({ label, active, onClick, setRef }: { label: string; active: boolean; onClick: () => void; setRef: (el: HTMLButtonElement | null) => void }) {
  return (
    <button ref={setRef} type="button" onClick={onClick} aria-label={`Show details: ${label}`} aria-pressed={active}
      style={{ visibility: 'hidden' }} className="pointer-events-auto absolute left-0 top-0 flex items-center gap-2 whitespace-nowrap will-change-transform">
      <span className="relative grid h-7 w-7 place-items-center rounded-full border border-neon bg-bg/80">
        <span className="absolute inset-0 animate-[pulse-ring_2s_ease-out_infinite] rounded-full border border-neon" />
        <span className={`h-2.5 w-2.5 rounded-full ${active ? 'bg-white' : 'bg-neon'}`} />
      </span>
      <span className={`hidden rounded-lg border px-2.5 py-1 text-xs font-medium backdrop-blur sm:inline ${active ? 'border-neon bg-brand/60 text-white' : 'border-line bg-bg/80 text-white/90'}`}>{label}</span>
    </button>
  )
}

function CameraRig({ goal, controlsRef }: { goal: Goal | null; controlsRef: React.RefObject<Controls | null> }) {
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
    const stop = () => { active.current = false }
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

interface SceneProps {
  product: Product
  controlsRef: React.RefObject<Controls | null>
  goal: Goal | null
  autoRotate: boolean
  showHotspots: boolean
  hotspotEls: React.RefObject<(HTMLElement | null)[]>
  onFallback: () => void
}

function Scene({ product, controlsRef, goal, autoRotate, showHotspots, hotspotEls, onFallback }: SceneProps) {
  const meta = MODEL_META[product.kind]
  const anchors = ANCHORS[product.kind]
  const grounded = GROUNDED.includes(product.kind)
  const modelRef = useRef<Group>(null)
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => { invalidate() }, [invalidate, product.id])

  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 8, 5]} intensity={1.8} />
      <directionalLight position={[-6, 3, -4]} intensity={0.8} color="#aaa0d5" />
      <pointLight position={[0, -1.5, 0]} intensity={26} distance={9} color={product.accent} />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.4} position={[0, 5, -6]} scale={[12, 5, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[-6, 1, 3]} rotation={[0, Math.PI / 2, 0]} scale={[8, 3, 1]} color="#6aa8ff" />
        <Lightformer form="rect" intensity={1.2} position={[6, 2, 4]} rotation={[0, -Math.PI / 2, 0]} scale={[8, 3, 1]} color={product.accent} />
        <Lightformer form="ring" intensity={1.5} position={[0, 6, 0]} rotation={[Math.PI / 2, 0, 0]} scale={4} />
      </Environment>

      <Platform accent={product.accent} />
      <Sparkles count={70} scale={[8, 5, 8]} size={2.2} speed={0.35} color={product.accent} opacity={0.7} />

      <Float speed={1.4} rotationIntensity={grounded ? 0 : 0.05} floatIntensity={grounded ? 0 : 0.3} floatingRange={[-0.05, 0.1]}>
        <group ref={modelRef} position={[0, meta.lift, 0]} scale={meta.scale}>
          <ModelLoader product={product} onFallback={onFallback} />
        </group>
      </Float>
      <HotspotProjector groupRef={modelRef} anchors={anchors} els={hotspotEls} enabled={showHotspots} />

      <OrbitControls
        ref={controlsRef} makeDefault enablePan={false} enableDamping dampingFactor={0.08}
        minDistance={3.5} maxDistance={16} maxPolarAngle={Math.PI * 0.62}
        autoRotate={autoRotate} autoRotateSpeed={0.9} target={ORBIT_TARGET}
      />
      <CameraRig goal={goal} controlsRef={controlsRef} />
    </>
  )
}

/* ───────── viewer shell ───────── */
function ViewerFallback({ product, message }: { product: Product; message: string }) {
  return (
    <div className="relative h-full w-full">
      <ProductArt kind={product.kind} accent={product.accent} title={product.name} />
      <div className="absolute inset-x-4 bottom-4 flex items-center gap-3 rounded-2xl border border-amber-400/40 bg-bg/85 px-4 py-3 text-sm backdrop-blur">
        <TriangleAlert size={18} className="shrink-0 text-amber-300" />{message}
      </div>
    </div>
  )
}

interface Props { product: Product; view: ViewKey; onViewChange: (v: ViewKey) => void }

export default function ThreeDViewer({ product, view, onViewChange }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const controlsRef = useRef<Controls | null>(null)
  const hotspotEls = useRef<(HTMLElement | null)[]>([])
  const goalId = useRef(0)
  const [goal, setGoal] = useState<Goal | null>(null)
  const [autoRotate, setAutoRotate] = useState(true)
  const [showHotspots, setShowHotspots] = useState(true)
  const [activeIdx, setActiveIdx] = useState<number | null>(null)
  const [nativeFull, setNativeFull] = useState(false)
  const [pseudoFull, setPseudoFull] = useState(false)
  const [glbFailed, setGlbFailed] = useState(false)
  const [hovering, setHovering] = useState(false)
  const [modeOverride, setModeOverride] = useState<{ id: string; sketchfab: boolean } | null>(null)
  const webgl = useMemo(() => hasWebGL(), [])
  const isFull = nativeFull || pseudoFull
  const useSketchfab = Boolean(product.sketchfabUrl) && (modeOverride?.id === product.id ? modeOverride.sketchfab : true)

  const flyTo = useCallback((pos: V3) => { goalId.current += 1; setGoal({ pos, id: goalId.current }) }, [])

  // thumbnails / external view changes move the camera
  useEffect(() => { flyTo(VIEW_PRESETS[view].position) }, [view, flyTo])

  useEffect(() => {
    const onChange = () => setNativeFull(document.fullscreenElement === wrapRef.current)
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])
  useEffect(() => {
    if (!pseudoFull) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setPseudoFull(false) }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [pseudoFull])

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else if (pseudoFull) setPseudoFull(false)
      else if (wrapRef.current?.requestFullscreen) await wrapRef.current.requestFullscreen()
      else setPseudoFull(true)
    } catch { setPseudoFull((p) => !p) }
  }

  const zoom = (factor: number) => {
    const c = controlsRef.current
    if (!c) return
    const offset = c.object.position.clone().sub(c.target)
    offset.setLength(MathUtils.clamp(offset.length() * factor, 3.5, 16))
    const p = offset.add(c.target)
    flyTo([p.x, p.y, p.z])
  }
  const reset = () => { onViewChange('hero'); flyTo(VIEW_PRESETS.hero.position); setActiveIdx(null) }

  const hotspots = product.hotspots ?? []
  const active = activeIdx !== null ? hotspots[activeIdx] : undefined
  const tool = 'grid h-11 w-11 place-items-center rounded-full border border-line bg-bg/70 text-white backdrop-blur transition hover:border-neon hover:bg-brand/30'

  return (
    <div ref={wrapRef} onPointerEnter={() => setHovering(true)} onPointerLeave={() => setHovering(false)}
      className={`keep-white glass glow-border relative overflow-hidden bg-[radial-gradient(ellipse_at_50%_60%,rgba(170,160,213,0.22),transparent_65%)] ${isFull ? (pseudoFull ? 'fixed inset-0 z-[60] h-screen rounded-none' : 'h-screen rounded-none') : 'h-[62vh] min-h-[440px] rounded-3xl'}`}>
      {product.sketchfabUrl && (
        <div className="absolute left-4 top-4 z-20 flex items-center gap-1 rounded-full border border-line bg-bg/80 p-1 backdrop-blur">
          <button
            type="button"
            onClick={() => setModeOverride({ id: product.id, sketchfab: true })}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition ${useSketchfab ? 'bg-brand text-white' : 'text-muted hover:text-white'}`}
          >
            Sketchfab 3D
          </button>
          <button
            type="button"
            onClick={() => setModeOverride({ id: product.id, sketchfab: false })}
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
        <ErrorBoundary fallback={<ViewerFallback product={product} message="The 3D renderer hit a problem, so a static preview is shown instead." />}>
          <Canvas camera={{ position: VIEW_PRESETS.hero.position, fov: 38, near: 0.1, far: 100 }} dpr={[1, 1.75]} gl={{ antialias: true, powerPreference: 'high-performance' }} aria-label={`Interactive 3D model of ${product.name}`}>
            <Suspense fallback={null}>
              <Scene product={product} controlsRef={controlsRef} goal={goal} autoRotate={autoRotate && activeIdx === null && !hovering} showHotspots={showHotspots}
                hotspotEls={hotspotEls} onFallback={() => setGlbFailed(true)} />
            </Suspense>
          </Canvas>
        </ErrorBoundary>
      ) : (
        <ViewerFallback product={product} message="3D isn’t supported on this device or browser (WebGL is unavailable). Showing a static preview." />
      )}

      {/* info points (projected from 3D anchors) */}
      {webgl && showHotspots && hotspots.length > 0 && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {hotspots.map((h, i) => (
            <HotspotButton key={h.title} label={h.title} active={activeIdx === i}
              setRef={(el) => { hotspotEls.current[i] = el }}
              onClick={() => setActiveIdx((cur) => (cur === i ? null : i))} />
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
        <span className="inline-flex items-center gap-1 rounded-lg border border-electric/60 bg-brand/30 px-2.5 py-1 text-xs font-bold backdrop-blur"><Box size={13} />3D</span>
        <button type="button" className={tool} onClick={toggleFullscreen} aria-label={isFull ? 'Exit fullscreen' : 'Enter fullscreen'}>{isFull ? <Minimize2 size={18} /> : <Maximize2 size={18} />}</button>
      </div>

      {/* toolbar */}
      {webgl && (
        <div className="absolute right-4 top-1/2 flex -translate-y-1/2 flex-col gap-2">
          <button type="button" className={`${tool} ${autoRotate ? 'border-neon bg-brand/30' : ''}`} onClick={() => setAutoRotate((a) => !a)} aria-pressed={autoRotate} aria-label="Toggle auto-rotate"><RotateCw size={18} /></button>
          <button type="button" className={tool} onClick={() => zoom(0.78)} aria-label="Zoom in"><ZoomIn size={18} /></button>
          <button type="button" className={tool} onClick={() => zoom(1.28)} aria-label="Zoom out"><ZoomOut size={18} /></button>
          <button type="button" className={tool} onClick={reset} aria-label="Reset camera"><RotateCcw size={18} /></button>
          {hotspots.length > 0 && (
            <button type="button" className={tool} onClick={() => { setShowHotspots((s) => !s); setActiveIdx(null) }} aria-pressed={showHotspots} aria-label={showHotspots ? 'Hide info points' : 'Show info points'}>
              {showHotspots ? <Eye size={18} /> : <EyeOff size={18} />}
            </button>
          )}
        </div>
      )}

      {/* hotspot panel */}
      {active && activeIdx !== null && (
        <div className="glass glow-border absolute bottom-4 left-4 right-20 max-w-sm rounded-2xl p-4 sm:right-auto" role="dialog" aria-label={active.title}>
          <div className="flex items-start justify-between gap-3">
            <div><p className="tech-label text-[10px] text-neon">Info point {activeIdx + 1}/{hotspots.length}</p><h3 className="font-display text-lg font-semibold">{active.title}</h3></div>
            <button type="button" onClick={() => setActiveIdx(null)} aria-label="Close info" className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/5 hover:bg-white/10"><X size={16} /></button>
          </div>
          <p className="mt-2 text-sm text-white/85">{active.body}</p>
          <div className="mt-3 flex gap-2">
            <button type="button" aria-label="Previous info point" onClick={() => setActiveIdx((activeIdx + hotspots.length - 1) % hotspots.length)} className="grid h-8 w-8 place-items-center rounded-full border border-line hover:border-neon"><ChevronLeft size={16} /></button>
            <button type="button" aria-label="Next info point" onClick={() => setActiveIdx((activeIdx + 1) % hotspots.length)} className="grid h-8 w-8 place-items-center rounded-full border border-line hover:border-neon"><ChevronRight size={16} /></button>
          </div>
        </div>
      )}

      {!active && webgl && (
        <p className="pointer-events-none absolute inset-x-0 bottom-4 text-center text-xs text-muted">Drag to rotate · Scroll or pinch to zoom{hotspots.length > 0 && showHotspots ? ' · Tap a point for details' : ''}</p>
      )}
      {glbFailed && <p className="absolute bottom-12 left-4 rounded-lg bg-bg/80 px-3 py-1.5 text-xs text-amber-200">The model file couldn’t be loaded — showing the built-in model.</p>}
    </div>
  )
}
