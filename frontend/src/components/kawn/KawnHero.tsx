import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { hero } from './content'
import { useReveal } from './useReveal'
import Aurora from '../reactbits/Aurora'
import BlurText from '../reactbits/BlurText'
import ShinyText from '../reactbits/ShinyText'

const HeroStage = lazy(() => import('./hero/HeroStage'))

function useCanRender3D() {
  const [ok, setOk] = useState(false)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let supported = false
    try {
      const probe = document.createElement('canvas')
      supported = Boolean(probe.getContext('webgl2') ?? probe.getContext('webgl'))
    } catch {
      supported = false
    }
    if (!supported) return
    if (window.matchMedia('(max-width: 767px)').matches) return

    setOk(true)
  }, [])

  return ok
}

export default function KawnHero() {
  const can3D = useCanRender3D()
  const { ref, cls } = useReveal<HTMLDivElement>({ threshold: 0 })
  const sectionRef = useRef<HTMLElement>(null)
  const [depth, setDepth] = useState(0)
  const progressRef = useRef(0)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let frame = 0
    const read = () => {
      frame = 0
      const element = sectionRef.current
      if (!element) return
      const height = element.offsetHeight || 1
      const scrollable = Math.max(1, height - window.innerHeight)
      const progress = Math.min(1, Math.max(0, window.scrollY / scrollable))
      progressRef.current = progress
      setDepth(Math.round(progress * 100) / 100)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read)
    }

    read()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <section
      id="top"
      ref={sectionRef}
      className="k-sec-green relative"
      aria-label="KAWN Hero"
      style={{ height: '210svh' }}
    >
      <div className="sticky top-0 flex h-svh items-center overflow-hidden">
        <Aurora intensity="medium" />

        {can3D && (
          <div
            className="absolute inset-0"
            style={{ opacity: 1, willChange: 'transform, opacity' }}
          >
            <Suspense fallback={null}>
              <HeroStage progressRef={progressRef} />
            </Suspense>
          </div>
        )}

        {/* Legibility scrim on the left where editorial headline sits (adapts to theme) */}
        <div
          aria-hidden="true"
          className="kawn-hero-scrim pointer-events-none absolute inset-0"
        />

        <div
          ref={ref}
          className={`relative mx-auto w-full max-w-6xl px-5 pt-20 text-center sm:px-8 lg:text-left ${cls}`}
          style={{
            transform: `translate3d(0, ${depth * -36}%, 0)`,
            opacity: Math.max(0, 1 - depth * 2.5),
            willChange: 'transform, opacity',
          }}
        >
          <div className="mx-auto max-w-xl lg:mx-0 lg:max-w-[44%]">
            <p
              className="k-label k-reveal mb-5 inline-flex items-center gap-2 rounded-full border border-line bg-bg2/70 px-4 py-1.5 backdrop-blur-md"
              style={{ '--k-delay': '100ms' } as React.CSSProperties}
            >
              <ShinyText text={hero.eyebrow} />
            </p>

            <h1 className="k-display text-[clamp(2.75rem,7.2vw,5.75rem)] leading-[1.06] tracking-tight text-white">
              <span className="block">
                <BlurText
                  text="The future"
                  delay={80}
                  className="justify-center lg:justify-start"
                />
              </span>
              <span className="block">
                <BlurText
                  text="is now."
                  delay={120}
                  highlightLast
                  highlightClassName="text-gradient pb-1"
                  className="justify-center lg:justify-start"
                />
              </span>
            </h1>

            <p
              className="k-body k-reveal mx-auto mt-6 max-w-xl text-base leading-relaxed sm:text-lg lg:mx-0"
              style={{ '--k-delay': '420ms' } as React.CSSProperties}
            >
              {hero.body}
            </p>
          </div>
        </div>

        {/* Scroll invitation */}
        <a
          href="#about"
          className="absolute inset-x-0 bottom-8 mx-auto flex w-fit flex-col items-center gap-2.5 text-white/60 transition-colors duration-300 hover:text-white"
          style={{ opacity: Math.max(0, 1 - depth * 6) }}
          aria-label={hero.scrollHint}
        >
          <span className="k-label">{hero.scrollHint}</span>
          <span className="grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-bg2/40 backdrop-blur-sm">
            <ChevronDown size={16} className="animate-floaty" strokeWidth={1.5} />
          </span>
        </a>
      </div>
    </section>
  )
}
