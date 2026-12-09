import { Suspense, lazy, useEffect, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import HeroScene from '../art/HeroScene'
import { ButtonLink } from '../common/Button'

/**
 * The 3D house, loaded only once the page is up.
 *
 * three.js is ~300 kB gzipped. Putting it in the landing chunk would delay the
 * headline for everyone, including visitors who never scroll. Lazy-loading it
 * keeps the first paint on the existing budget, and the procedural SVG scene
 * that used to be the hero now serves as the fallback underneath - so there is
 * never an empty frame while the house arrives.
 */
const HeroScene3D = lazy(() => import('../art/HeroScene3D'))

/** True when the visitor has asked the system for less animation. */
function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const read = () => setReduced(query.matches)
    read()
    query.addEventListener('change', read)
    return () => query.removeEventListener('change', read)
  }, [])

  return reduced
}

export default function Hero() {
  const reducedMotion = usePrefersReducedMotion()

  // A camera that never stops moving is exactly what that preference asks us
  // not to do, so it keeps the still artwork instead.
  const show3D = !reducedMotion

  return (
    <section className="relative isolate overflow-hidden">
      <div className="absolute inset-0 -z-10">
        {show3D ? (
          <Suspense fallback={<HeroScene />}>
            <HeroScene3D />
          </Suspense>
        ) : (
          <HeroScene />
        )}
      </div>

      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-bg via-bg/85 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-bg to-transparent" />

      <div className="mx-auto flex min-h-[88vh] max-w-7xl flex-col justify-center px-4 pb-24 pt-28 sm:px-6">
        <p className="tech-label animate-fade-up mb-5 text-xs text-neon">Digital Exhibition · 2050</p>
        <h1 className="animate-fade-up font-display text-5xl font-bold leading-[1.02] sm:text-7xl lg:text-8xl" style={{ animationDelay: '.08s' }}>
          Explore<br /><span className="text-gradient italic">the Future</span>
        </h1>
        <p className="animate-fade-up mt-6 max-w-md text-lg text-white/85" style={{ animationDelay: '.16s' }}>Discover tomorrow’s innovations, today.</p>
        <div className="animate-fade-up mt-9 flex flex-wrap gap-4" style={{ animationDelay: '.24s' }}>
          <ButtonLink to="/exhibition" size="lg" variant="outline">Enter Exhibition <ArrowRight size={18} /></ButtonLink>
          <ButtonLink to="/categories" size="lg" variant="ghost">Browse Categories</ButtonLink>
        </div>
      </div>
    </section>
  )
}
