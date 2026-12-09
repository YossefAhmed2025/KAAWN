import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import Toaster from '../common/Toaster'

export default function Layout() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo({ top: 0 }) }, [pathname])

  /*
   * The homepage brings its own navigation and footer.
   *
   * It is a full-bleed exhibition with a floating liquid-glass bar and a
   * closing footer of its own, so the shared chrome would be a second navbar
   * stacked on the first. Every other route is untouched.
   */
  const standalone = pathname === '/'

  return (
    <div className={standalone ? 'relative min-h-screen overflow-x-clip' : 'kawn-bg relative min-h-screen overflow-x-clip'}>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:rounded-full focus:bg-brand focus:px-4 focus:py-2">Skip to content</a>
      {!standalone && <Navbar />}
      <main id="main" className={standalone ? '' : 'min-h-[70vh]'}><Outlet /></main>
      {!standalone && <Footer />}
      <Toaster />
    </div>
  )
}
