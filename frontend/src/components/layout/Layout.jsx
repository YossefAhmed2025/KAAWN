import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import Toaster from '../common/Toaster'
import { useAuth } from '../../store/auth'
export default function Layout() {
  const { pathname, hash } = useLocation()
  const hydrate = useAuth((s) => s.hydrate)

  /*
   * Honour the hash on arrival, then fall back to the top.
   *
   * Without this, "About" and "Contact" in the navbar were dead from every
   * route but the homepage: the navbar only intercepts those clicks while you
   * are already on "/", so from anywhere else the router moved to "/#about"
   * and this effect immediately scrolled back to the top instead.
   *
   * The target is polled for rather than read once: arriving at "/#about"
   * mounts the whole homepage, 3D canvases included, and the section is not
   * in the document on the first frame after the route commits.
   */
  useEffect(() => {
    const id = hash.slice(1)
    if (!id) {
      window.scrollTo({
        top: 0,
      })
      return
    }
    let frame = 0
    let tries = 0
    const look = () => {
      const el = document.getElementById(id)
      if (el) {
        el.scrollIntoView({
          behavior: 'smooth',
        })
        return
      }
      if (tries++ < 90) frame = requestAnimationFrame(look)
      else
        window.scrollTo({
          top: 0,
        })
    }
    frame = requestAnimationFrame(look)
    return () => cancelAnimationFrame(frame)
  }, [pathname, hash])

  /*
   * Ask the API who is signed in, once per page load.
   *
   * It lives here rather than in the navbar because the navbar is not
   * rendered on the standalone routes, and a visitor who lands straight on
   * /login while already holding a valid cookie should still be recognised.
   * The store de-duplicates concurrent calls, so this stays one request.
   */
  useEffect(() => {
    void hydrate()
  }, [hydrate])

  /*
   * Which shared chrome a route gets, decided separately for the two halves.
   *
   * The navigation is now one component for the whole site - the homepage's
   * own floating bar is gone - so every route takes it except the auth pages,
   * which are a two-up brand screen with nothing on them but a form.
   *
   * The footer is not shared with the homepage, which closes with its own.
   * Rendering both would stack two footers.
   */
  const bare = pathname === '/login' || pathname === '/signup'
  const sharedFooter = !bare && pathname !== '/'
  return (
    <div className={bare ? 'relative min-h-screen overflow-x-clip' : 'kawn-bg relative min-h-screen overflow-x-clip'}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:rounded-full focus:bg-brand focus:px-4 focus:py-2"
      >
        Skip to content
      </a>
      {!bare && <Navbar />}
      <main id="main" className={bare ? '' : 'min-h-[70vh]'}>
        <Outlet />
      </main>
      {sharedFooter && <Footer />}
      <Toaster />
    </div>
  )
}
