import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import ErrorBoundary from '../common/ErrorBoundary'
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
        style={{
          background: 'radial-gradient(circle, rgba(20,80,92,0.95), transparent 64%)',
        }}
      />
      <div
        className="absolute left-[18%] top-[62%] h-[34rem] w-[34rem] -translate-x-1/2 rounded-full blur-3xl"
        style={{
          background: 'radial-gradient(circle, rgba(224,169,94,0.16), transparent 66%)',
        }}
      />
      <div
        className="absolute right-[8%] top-[20%] h-[30rem] w-[30rem] rounded-full blur-3xl"
        style={{
          background: 'radial-gradient(circle, rgba(8,39,48,0.85), transparent 70%)',
        }}
      />
    </div>
  )
}
function HeroArtwork() {
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox="0 0 760 520"
      role="presentation"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="hero-podium" x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="#1d5961" />
          <stop offset="1" stopColor="#082730" />
        </linearGradient>
        <linearGradient id="hero-car" x1="0" x2="0.8" y1="0" y2="1">
          <stop stopColor="#d9c29f" />
          <stop offset="1" stopColor="#98734a" />
        </linearGradient>
      </defs>
      <ellipse
        cx="416"
        cy="404"
        rx="302"
        ry="70"
        fill="url(#hero-podium)"
        stroke="#d49b57"
        strokeOpacity=".65"
        strokeWidth="2"
      />
      <ellipse cx="416" cy="404" rx="276" ry="51" fill="none" stroke="#a9c5c0" strokeOpacity=".22" />
      <path
        d="m202 351 18-51c7-21 25-35 47-42l76-24 43-46c14-15 33-23 53-23h76c24 0 45 12 57 32l27 43 57 19c18 6 31 19 38 36l14 36-16 20H207z"
        fill="url(#hero-car)"
        stroke="#f0d9b4"
        strokeWidth="3"
      />
      <path
        d="m364 242 37-39c10-11 24-17 39-17h69c16 0 30 8 39 21l24 35z"
        fill="#153d46"
        stroke="#c7d7cc"
        strokeOpacity=".75"
        strokeWidth="2"
      />
      <path d="m411 201-39 41m116-57v57" stroke="#c7d7cc" strokeOpacity=".55" strokeWidth="2" />
      <path d="M235 299h-26m463 0h25" stroke="#f0d9b4" strokeLinecap="round" strokeWidth="7" />
      <circle cx="294" cy="350" r="37" fill="#082730" stroke="#d8c6a9" strokeWidth="5" />
      <circle cx="294" cy="350" r="16" fill="#547078" stroke="#d49b57" strokeWidth="4" />
      <circle cx="615" cy="350" r="37" fill="#082730" stroke="#d8c6a9" strokeWidth="5" />
      <circle cx="615" cy="350" r="16" fill="#547078" stroke="#d49b57" strokeWidth="4" />
      <g stroke="#c5d5cb" strokeLinecap="round" strokeLinejoin="round" strokeWidth="8">
        <path d="m160 265 2 37-14 40m12-40 20 34m-21-19-24 37m24-37 18 42" />
        <path d="m145 342-8 26m20-26 8 27" />
      </g>
      <circle cx="162" cy="245" r="19" fill="#d9c29f" stroke="#f0d9b4" strokeWidth="3" />
      <path d="m145 271 18-8 18 9 2 35-23 13-21-15z" fill="#1d5961" stroke="#a9c5c0" strokeWidth="3" />
      <circle cx="169" cy="245" r="4" fill="#d49b57" />
    </svg>
  )
}
export default function KawnHero() {
  const can3D = useCanRender3D()
  const [stageReady, setStageReady] = useState(false)
  const handleStageReady = useCallback(() => setStageReady(true), [])
  const { ref, cls } = useReveal({
    threshold: 0,
  })
  const sectionRef = useRef(null)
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
    window.addEventListener('scroll', onScroll, {
      passive: true,
    })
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
       */ className="k-sec-green relative"
      aria-label="KAWN"
      style={{
        height: '220svh',
      }}
    >
      <div className="sticky top-0 flex h-svh items-center overflow-hidden">
        <Atmosphere />

        {/*
          The stage has its own half of the hero now.
           It used to be a full-bleed background with the headline sitting on
          top of it, and the car came up through the sub-head and the second
          button - no amount of camera work fixes a layout where the subject
          and the copy are fighting for the same pixels. Giving the exhibit a
          column of its own is what every showroom site does, and it is also
          what lets the camera point straight at the car again.
           Below `lg` there is no room for two columns, so the stage takes the
          lower half and the copy sits above it.
         */}
        <div
          className="absolute inset-x-0 bottom-0 top-[44%] lg:inset-y-0 lg:left-[38%] lg:right-0 lg:top-0"
          style={{
            willChange: 'transform, opacity',
          }}
        >
          {(!can3D || !stageReady) && <HeroArtwork />}
          {can3D && (
            <ErrorBoundary fallback={<HeroArtwork />}>
              <Suspense fallback={<HeroArtwork />}>
                <HeroStage progressRef={progressRef} onReady={handleStageReady} />
              </Suspense>
            </ErrorBoundary>
          )}
        </div>

        {/*
          Legibility, aimed where the copy actually is. A centred radial made
          sense when the headline was over the car; with the two side by side
          what the type needs is a wash coming in from its own edge, falling
          off well before it reaches the exhibit - dimming the thing being
          sold is the one thing a scrim must not do.
         */}
        {/* These are classes rather than inline styles because the wash has to
            flip with the theme: a dark scrim over the light ground greys the
            headline out instead of lifting it, and an inline style cannot be
            overridden by the light-mode rule. */}
        <div aria-hidden="true" className="k-hero-scrim pointer-events-none absolute inset-0 hidden lg:block" />
        <div aria-hidden="true" className="k-hero-scrim-sm pointer-events-none absolute inset-0 lg:hidden" />

        <div className="relative mx-auto w-full max-w-7xl px-5 sm:px-8">
          <div
            ref={ref}
            className={`max-w-xl lg:max-w-[36rem] ${cls}`}
            style={{
              transform: `translate3d(0, ${depth * -40}%, 0)`,
              opacity: Math.max(0, 1 - depth * 2.6),
              willChange: 'transform, opacity',
            }}
          >
            <p
              className="k-label k-reveal mb-7"
              style={{
                '--k-delay': '120ms',
              }}
            >
              {hero.eyebrow}
            </p>

            {/*
              Smaller than it was, because it is in a column now rather than
              across the whole screen - at the old clamp two words filled the
              column and the line broke in the wrong place.
             */}
            <h1 className="k-display text-[clamp(2.9rem,6.4vw,5.6rem)]">
              {hero.headline.map((line, i) => (
                <span className="k-line" key={line}>
                  <span
                    style={{
                      '--k-delay': `${260 + i * 130}ms`,
                    }}
                  >
                    {line}
                  </span>
                </span>
              ))}
            </h1>

            <p
              className="k-body k-reveal mt-8 max-w-lg text-base sm:text-lg"
              style={{
                '--k-delay': '640ms',
              }}
            >
              {hero.body}
            </p>

            <div
              className="k-reveal mt-10 flex flex-wrap items-center gap-4"
              style={{
                '--k-delay': '780ms',
              }}
            >
              <a href={hero.primary.href} className="k-btn k-btn-primary k-btn-lg k-group">
                {hero.primary.label}
              </a>
              <a href={hero.secondary.href} className="k-btn k-btn-ghost k-btn-lg">
                {hero.secondary.label}
              </a>
            </div>
          </div>
        </div>

        {/* The invitation to scroll, which fades the moment it is accepted.
            Left-aligned with the copy rather than centred on the screen, so it
            belongs to the column it sits under instead of to the exhibit. */}
        <div className="pointer-events-none absolute inset-x-0 bottom-8">
          <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
            <a
              href="#about"
              className="pointer-events-auto flex w-fit items-center gap-4 text-white/55 transition-colors duration-300 hover:text-white"
              style={{
                opacity: Math.max(0, 1 - depth * 6),
              }}
              aria-label={hero.scrollHint}
            >
              <span className="grid h-10 w-10 place-items-center rounded-full border border-white/20">
                <ChevronDown size={16} className="animate-floaty" strokeWidth={1.5} />
              </span>
              <span className="k-label">{hero.scrollHint}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
