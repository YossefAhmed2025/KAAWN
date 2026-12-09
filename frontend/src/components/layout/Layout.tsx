import { Suspense, lazy, useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import Toaster from '../common/Toaster'
import SpotlightCursor from '../common/SpotlightCursor'
import ErrorBoundary from '../common/ErrorBoundary'
import { useTheme } from '../../store'

const GhostFibers = lazy(() => import('../reactbits/GhostFibers'))

interface FiberProfile {
  enabled: boolean
  isMobile: boolean
  isLowPower: boolean
}

function getFiberProfile(): FiberProfile {
  if (typeof window === 'undefined') return { enabled: false, isMobile: false, isLowPower: false }
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    return { enabled: false, isMobile: false, isLowPower: true }
  }
  const isMobile = window.matchMedia?.('(max-width: 767px)').matches ?? false
  const cores = navigator.hardwareConcurrency ?? 8
  const isLowPower = isMobile || cores <= 4
  return { enabled: true, isMobile, isLowPower }
}

export default function Layout() {
  const { pathname, hash } = useLocation()
  const theme = useTheme((s) => s.theme)
  const isLight = theme === 'light'
  const [profile, setProfile] = useState<FiberProfile>(getFiberProfile)

  useEffect(() => {
    const mqReduce = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    const mqMobile = window.matchMedia?.('(max-width: 767px)')
    const update = () => setProfile(getFiberProfile())
    mqReduce?.addEventListener?.('change', update)
    mqMobile?.addEventListener?.('change', update)
    return () => {
      mqReduce?.removeEventListener?.('change', update)
      mqMobile?.removeEventListener?.('change', update)
    }
  }, [])

  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1))
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' })
        return
      }
    }
    window.scrollTo({ top: 0 })
  }, [pathname, hash])

  return (
    <div className="kawn-bg relative min-h-screen overflow-x-clip">
      {/* Adaptive WebGL2 GhostFibers background tuned per device capability */}
      {profile.enabled && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 opacity-75"
        >
          <ErrorBoundary fallback={null}>
            <Suspense fallback={null}>
              <GhostFibers
                glowColor={isLight ? '#6b58b8' : '#c8cde3'}
                lineColor={isLight ? '#3e3866' : '#ffffff'}
                secondaryColor={isLight ? '#b8bdd4' : '#7c6bc4'}
                layers={profile.isLowPower ? 2 : 3}
                twist={1.15}
                threads={profile.isLowPower ? 28 : 48}
                density={profile.isLowPower ? 0.65 : 0.85}
                particles={profile.isLowPower ? 0.2 : 0.35}
                fiberStyle="dots"
                depthOfField={profile.isMobile ? 0.45 : 0.8}
                hoverEffect="focus"
                intro
                mouseInteraction={!profile.isMobile}
                lightMode={isLight}
                glow={isLight ? 0.32 : profile.isLowPower ? 0.45 : 0.62}
                brightness={isLight ? 0.55 : 0.72}
                vignette={0.45}
                dpr={profile.isLowPower ? 1 : 1.5}
              />
            </Suspense>
          </ErrorBoundary>
        </div>
      )}

      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:rounded-full focus:bg-brand focus:px-4 focus:py-2 focus:text-[#17152F]"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main" className="relative z-10 min-h-[70vh]">
        <Outlet />
      </main>
      <div className="relative z-10">
        <Footer />
      </div>
      <SpotlightCursor />
      <Toaster />
    </div>
  )
}
