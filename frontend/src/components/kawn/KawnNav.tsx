import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Menu, ShoppingBag, X } from 'lucide-react'
import { navLinks } from './content'
import { useCart, selectCartCount } from '../../store'

/**
 * The floating liquid-glass navigation.
 *
 * Two things make it read as glass rather than a grey bar: the backdrop blur
 * is paired with a saturation boost, so colour behind it bleeds through
 * instead of going flat, and the panel carries an inset top highlight that
 * behaves like a lit edge. Both live in `.k-glass`.
 *
 * It starts nearly invisible over the hero and firms up once the page moves,
 * which is the whole point of floating it: the opening frame belongs to the
 * 3D scene, not to the chrome.
 */
export default function KawnNav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState<string>('home')
  const count = useCart(selectCartCount)

  useEffect(() => {
    const read = () => setScrolled(window.scrollY > 40)
    read()
    window.addEventListener('scroll', read, { passive: true })
    return () => window.removeEventListener('scroll', read)
  }, [])

  // Which section the reader is in. One observer over the sections the nav
  // points at, rather than measuring offsets on every scroll event.
  useEffect(() => {
    const ids = navLinks.map((l) => l.href.replace('#', ''))
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el))

    if (sections.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible) setActive(visible.target.id)
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: [0, 0.2, 0.6] },
    )

    sections.forEach((s) => observer.observe(s))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-[80] px-3 pt-3 sm:px-5 sm:pt-5">
      <nav
        aria-label="Primary"
        className={[
          'pointer-events-auto mx-auto flex max-w-6xl items-center gap-3 rounded-full px-3 py-2 transition-all duration-700 sm:gap-6 sm:px-4',
          scrolled ? 'k-glass' : 'border border-white/10 bg-white/[0.04] backdrop-blur-md',
        ].join(' ')}
        style={{ transitionTimingFunction: 'var(--k-ease)' }}
      >
        <a
          href="#top"
          className="k-display ms-2 shrink-0 text-xl tracking-[0.22em] text-white sm:text-2xl"
          aria-label="KAWN, back to top"
        >
          KAWN
        </a>

        <ul className="mx-auto hidden items-center gap-1 lg:flex">
          {navLinks.map((link) => {
            const id = link.href.replace('#', '')
            const isActive = active === id
            return (
              <li key={link.id}>
                <a
                  href={link.href}
                  aria-current={isActive ? 'true' : undefined}
                  className={[
                    'relative rounded-full px-4 py-2 text-sm transition-colors duration-300',
                    isActive ? 'text-white' : 'text-white/60 hover:text-white',
                  ].join(' ')}
                >
                  {link.label}
                  {/* The indicator is a lit dot under the label, not an
                      underline: an underline on glass reads as a crack. */}
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 mx-auto block h-1 w-1 rounded-full transition-all duration-500"
                    style={{
                      background: 'var(--k-accent)',
                      opacity: isActive ? 1 : 0,
                      transform: isActive ? 'scale(1)' : 'scale(0.2)',
                    }}
                  />
                </a>
              </li>
            )
          })}
        </ul>

        <div className="ms-auto flex items-center gap-2 lg:ms-0">
          <a href="#chapter-01" className="k-btn k-btn-primary hidden sm:inline-flex">
            Explore Now
          </a>

          <Link
            to="/cart"
            aria-label={`Shopping bag, ${count} item${count === 1 ? '' : 's'}`}
            className="relative grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-white/5 text-white transition-colors duration-300 hover:bg-white/12"
          >
            <ShoppingBag size={18} strokeWidth={1.6} />
            {count > 0 && (
              <span
                className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full px-1 text-[0.625rem] font-bold"
                style={{ background: 'var(--k-accent)', color: 'var(--k-deep)' }}
              >
                {count}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-white/5 text-white transition-colors duration-300 hover:bg-white/12 lg:hidden"
          >
            {open ? <X size={18} strokeWidth={1.6} /> : <Menu size={18} strokeWidth={1.6} />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="k-glass pointer-events-auto mx-auto mt-2 max-w-6xl rounded-3xl p-3 lg:hidden">
          <ul className="flex flex-col">
            {navLinks.map((link) => (
              <li key={link.id}>
                <a
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="k-display block border-b border-white/10 px-3 py-4 text-2xl text-white last:border-0"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <a
            href="#chapter-01"
            onClick={() => setOpen(false)}
            className="k-btn k-btn-primary mt-3 w-full"
          >
            Explore Now
          </a>
        </div>
      )}
    </header>
  )
}
