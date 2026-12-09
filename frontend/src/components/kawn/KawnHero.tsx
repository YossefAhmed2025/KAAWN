import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { hero } from './content'
import { useReveal } from './useReveal'

/**
 * The hero.
 *
 * Full height, with the 3D exhibit behind the headline rather than beside it —
 * the type sits *in* the scene, which is what makes it read as an exhibition
 * rather than a product shot with a caption.
 *
 * The stage is lazy-loaded and only mounts once the device has shown it can
 * take it, so the headline is readable on the first frame no matter what.
 */
const HeroStage = lazy(() => import('./hero/HeroStage'))

/** Can this device reasonably run the stage, and does its owner want it? */
function useCanRender3D() {
  const [ok, setOk] = useState(false)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    // A real context test, not a user-agent guess.
    let supported = false
    try {
      const probe = document.createElement('canvas')
      supported = Boolean(probe.getContext('webgl2') ?? probe.getContext('webgl'))
    } catch {
      supported = false
    }
    if (!supported) return

    // Phones get the still composition: a continuously rendering canvas behind
    // a headline is the wrong trade on a battery and a mobile connection.
    if (window.matchMedia('(max-width: 767px)').matches) return

    setOk(true)
  }, [])

  return ok
}

/**
 * The fallback, and the backdrop underneath the canvas either way.
 *
 * Soft lit volumes in the brand palette. It is not a loading spinner — on a
 * device that never gets the 3D stage, this *is* the hero, so it has to hold
 * up on its own.
 */
function Atmosphere() {
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
      <div
        className="absolute left-1/2 top-[42%] h-[52rem] w-[52rem] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(19,50,34,0.95), transparent 64%)' }}
      />
      <div
        className="absolute left-[18%] top-[62%] h-[34rem] w-[34rem] -translate-x-1/2 rounded-full blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(214,248,76,0.16), transparent 66%)' }}
      />
      <div
        className="absolute right-[8%] top-[20%] h-[30rem] w-[30rem] rounded-full blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(7,23,15,0.85), transparent 70%)' }}
      />
    </div>
  )
}

export default function KawnHero() {
  const can3D = useCanRender3D()
  const { ref, cls } = useReveal<HTMLDivElement>({ threshold: 0 })
  const sectionRef = useRef<HTMLElement>(null)
  const [depth, setDepth] = useState(0)
  /*
   * The same progress, twice.
   *
   * The ref is read by the camera inside the render loop sixty times a
   * second; the state drives the DOM fade and is rounded to two decimals so
   * it changes about a hundred times across the whole hero rather than once
   * per frame. One value could not do both without either stuttering the
   * camera or re-rendering the page constantly.
   */
  const progressRef = useRef(0)

  /**
   * How far through the hero we have scrolled, 0 → 1.
   *
   * Drives the cinematic handover to the About section: the type lifts and
   * fades while the scene sinks, so the two sections feel like one continuous
   * move rather than a cut. Read in an rAF-throttled scroll handler, and the
   * value only lands in state at two decimal places, so a full scroll of the
   * hero re-renders this component about a hundred times rather than once per
   * frame.
   */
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
      /*
       * Taller than the screen on purpose.
       *
       * The camera circles the house across the hero's scroll, and it needs
       * somewhere to travel: with a one-screen hero the whole orbit would be
       * over before the first flick finished. The stage inside is pinned, so
       * what moves is the shot, not the section.
       */
      className="k-sec-green relative"
      aria-label="KAWN"
      style={{ height: '220svh' }}
    >
      <div className="sticky top-0 flex h-svh items-center overflow-hidden">
      <Atmosphere />

      {can3D && (
        <div
          className="absolute inset-0"
          style={{
            // The scene recedes as the page moves on.
            // The scene stays: it is the hero now, not a backdrop behind one.
            opacity: 1,
            willChange: 'transform, opacity',
          }}
        >
          <Suspense fallback={null}>
            <HeroStage progressRef={progressRef} />
          </Suspense>
        </div>
      )}

      {/*
        Keeps the headline legible over whatever the exhibit is doing - but
        much lighter than it was. It used to cover a lit night scene; it now
        covers the page's own flat green, and at the old strength it was just
        dimming the car and the robot sitting under it.
      */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(54% 40% at 50% 34%, rgba(6,19,13,0.52) 0%, rgba(6,19,13,0.3) 44%, rgba(6,19,13,0.08) 72%, transparent 88%)',
        }}
      />

      <div
        ref={ref}
        className={`relative mx-auto w-full max-w-6xl px-5 text-center sm:px-8 ${cls}`}
        style={{
          transform: `translate3d(0, ${depth * -40}%, 0)`,
          opacity: Math.max(0, 1 - depth * 2.6),
          willChange: 'transform, opacity',
        }}
      >
        <p className="k-label k-reveal mb-7" style={{ '--k-delay': '120ms' } as React.CSSProperties}>
          {hero.eyebrow}
        </p>

        <h1 className="k-display text-[clamp(3.2rem,11vw,9.5rem)]">
          {hero.headline.map((line, i) => (
            <span className="k-line" key={line}>
              <span style={{ '--k-delay': `${260 + i * 130}ms` } as React.CSSProperties}>{line}</span>
            </span>
          ))}
        </h1>

        <p
          className="k-body k-reveal mx-auto mt-8 max-w-xl text-base sm:text-lg"
          style={{ '--k-delay': '640ms' } as React.CSSProperties}
        >
          {hero.body}
        </p>

        <div
          className="k-reveal mt-11 flex flex-wrap items-center justify-center gap-4"
          style={{ '--k-delay': '780ms' } as React.CSSProperties}
        >
          <a href={hero.primary.href} className="k-btn k-btn-primary k-btn-lg k-group">
            {hero.primary.label}
          </a>
          <a href={hero.secondary.href} className="k-btn k-btn-ghost k-btn-lg">
            {hero.secondary.label}
          </a>
        </div>
      </div>

      {/* The invitation to scroll, which fades the moment it is accepted. */}
      <a
        href="#about"
        className="absolute inset-x-0 bottom-8 mx-auto flex w-fit flex-col items-center gap-3 text-white/55 transition-colors duration-300 hover:text-white"
        style={{ opacity: Math.max(0, 1 - depth * 6) }}
        aria-label={hero.scrollHint}
      >
        <span className="k-label">{hero.scrollHint}</span>
        <span className="grid h-10 w-10 place-items-center rounded-full border border-white/20">
          <ChevronDown size={16} className="animate-floaty" strokeWidth={1.5} />
        </span>
      </a>
      </div>
    </section>
  )
}
