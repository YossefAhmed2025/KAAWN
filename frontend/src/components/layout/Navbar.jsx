import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  Box,
  FolderKanban,
  Home as HomeIcon,
  Info,
  Mail,
  Moon,
  Search,
  ShoppingCart,
  Sparkles,
  Sun,
  User,
} from 'lucide-react'
import { LogoMark } from '../common/Logo'
import CircleButton from '../common/CircleButton'
import PillNav from '../reactbits/PillNav'
import SearchOverlay from './SearchOverlay'
import { selectCartCount, useCart, useTheme } from '../../store'
import { useAuth } from '../../store/auth'
const navItems = [
  {
    label: 'Home',
    href: '/',
    icon: <HomeIcon />,
  },
  {
    label: 'About',
    href: '/#about',
    icon: <Info />,
  },
  {
    label: 'Collections',
    href: '/categories',
    icon: <FolderKanban />,
  },
  {
    label: 'Exhibition',
    href: '/exhibition',
    icon: <Sparkles />,
  },
  {
    label: 'Products',
    href: '/products',
    icon: <Box />,
  },
  {
    label: 'Contact',
    href: '/#contact',
    icon: <Mail />,
  },
]
const SECTION_HREF = {
  home: '/',
  about: '/#about',
  contact: '/#contact',
}
function RouterLink({ href = '/', ...rest }) {
  return <Link to={href} {...rest} />
}
export default function Navbar() {
  const [searchOpen, setSearchOpen] = useState(false)
  const user = useAuth((s) => s.user)
  const [scrolled, setScrolled] = useState(false)
  const [visibleSection, setVisibleSection] = useState('home')
  const count = useCart(selectCartCount)
  const theme = useTheme((s) => s.theme)
  const toggleTheme = useTheme((s) => s.toggle)
  const { pathname } = useLocation()
  const syncSection = useCallback(() => {
    const scrollY = window.scrollY
    setScrolled(scrollY > 24)
    if (pathname !== '/') return
    const atBottom = window.innerHeight + scrollY >= document.documentElement.scrollHeight - 72
    const contactEl = document.getElementById('contact')
    if (atBottom || (contactEl && contactEl.getBoundingClientRect().top <= window.innerHeight * 0.68)) {
      setVisibleSection('contact')
      return
    }
    const aboutEl = document.getElementById('about')
    if (aboutEl && aboutEl.getBoundingClientRect().top <= 180) {
      setVisibleSection('about')
      return
    }
    setVisibleSection('home')
  }, [pathname])
  useEffect(() => {
    syncSection()
    let raf = 0
    const onScroll = () => {
      if (!raf) {
        raf = requestAnimationFrame(() => {
          raf = 0
          syncSection()
        })
      }
    }
    window.addEventListener('scroll', onScroll, {
      passive: true,
    })
    let observer = null
    if (pathname === '/') {
      const els = ['top', 'about', 'contact'].map((id) => document.getElementById(id)).filter((el) => Boolean(el))
      if (els.length > 0) {
        observer = new IntersectionObserver(() => syncSection(), {
          threshold: [0, 0.15, 0.35, 0.6],
          rootMargin: '-88px 0px -25% 0px',
        })
        els.forEach((el) => observer?.observe(el))
      }
    }
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (raf) cancelAnimationFrame(raf)
      observer?.disconnect()
    }
  }, [pathname, syncSection])
  /* A product page belongs to the listing, and a single exhibit to the
     exhibition, so the parent link stays lit while you are inside one. */
  const activeHref =
    pathname === '/categories' || pathname.startsWith('/category/')
      ? '/categories'
      : pathname === '/products' || pathname.startsWith('/product/')
        ? '/products'
        : pathname.startsWith('/exhibition')
          ? '/exhibition'
          : pathname === '/'
            ? SECTION_HREF[visibleSection]
            : ''
  const handleItemClick = (item, _index, event) => {
    if (pathname !== '/' || !item.href) return
    const sectionMap = {
      '/': 'top',
      '/#about': 'about',
      '/#contact': 'contact',
    }
    const targetId = sectionMap[item.href]
    if (!targetId) return
    event.preventDefault()
    if (targetId === 'top') {
      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      })
      setVisibleSection('home')
    } else {
      document.getElementById(targetId)?.scrollIntoView({
        behavior: 'smooth',
      })
    }
  }
  const isLight = theme === 'light'

  /*
   * One bar, not two islands.
   *
   * The nav used to be a content-sized pill on the left and four glass orbs on
   * the right, with the gap between them growing with the viewport. Everything
   * now lives inside a single surface that spans the container, so the width is
   * the bar's own rather than dead space.
   *
   * The nav items are still sized by their labels and are NOT stretched to fill
   * the bar: stretching made each item ~190px wide, and the sliding highlight
   * then had to travel a fifth of the screen on every hover. They sit in a
   * flex-1 track instead, which gives the bar its width without touching the
   * item geometry.
   */
  const shellSurface = isLight
    ? scrolled
      ? 'linear-gradient(180deg, rgba(255,255,255,0.72), rgba(255,255,255,0.52))'
      : 'linear-gradient(180deg, rgba(255,255,255,0.52), rgba(255,255,255,0.34))'
    : scrolled
      ? 'linear-gradient(180deg, rgba(255,255,255,0.11), rgba(255,255,255,0.05))'
      : 'linear-gradient(180deg, rgba(255,255,255,0.07), rgba(255,255,255,0.03))'

  const shellShadow = isLight
    ? scrolled
      ? '0 22px 48px -22px rgba(12,54,64,0.30), 0 6px 18px -10px rgba(12,54,64,0.16)'
      : '0 16px 38px -20px rgba(12,54,64,0.20)'
    : scrolled
      ? '0 26px 56px -24px rgba(6,10,20,0.78), 0 8px 20px -12px rgba(6,10,20,0.55)'
      : '0 18px 44px -22px rgba(6,10,20,0.60)'

  const shellRim = isLight
    ? 'inset 0 0 0 1px rgba(255,255,255,0.62), inset 0 1.5px 0 rgba(255,255,255,0.95)'
    : 'inset 0 0 0 1px rgba(255,255,255,0.14), inset 0 1.5px 0 rgba(255,255,255,0.22)'

  const divider = isLight ? 'rgba(12,54,64,0.16)' : 'rgba(255,255,255,0.16)'

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-[80] px-3 pt-3 sm:px-5 sm:pt-4">
        <div className="mx-auto w-full max-w-7xl">
          {/*
            On scroll the bar condenses: it gives back a little width, tightens
            its padding and firms up its surface. The page is the subject once
            you are reading it, so the nav steps back rather than sitting at
            full presence over the content.
           */}
          <div
            className={`kawn-nav-shell pointer-events-auto relative mx-auto flex items-center gap-2 rounded-full transition-all duration-500 ease-out sm:gap-4 ${
              scrolled ? 'max-w-5xl py-1 pl-1.5 pr-1.5 sm:pl-2 sm:pr-2' : 'max-w-7xl py-1.5 pl-2 pr-2 sm:pl-3 sm:pr-3'
            }`}
            style={{
              background: shellSurface,
              boxShadow: shellShadow,
              backdropFilter: 'blur(20px) saturate(1.8)',
              WebkitBackdropFilter: 'blur(20px) saturate(1.8)',
            }}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full"
              style={{ boxShadow: shellRim }}
            />

            {/* flex-1 so the bar takes the container's width, min-w-0 so the
                collapse observer measures the space actually left for the nav
                rather than the whole shell. */}
            <div className="relative z-10 min-w-0 flex-1">
              <PillNav
                logo={<LogoMark size={24} />}
                logoAlt="KAWN Home"
                logoHref="/"
                items={navItems}
                activeHref={activeHref}
                onItemClick={handleItemClick}
                linkComponent={RouterLink}
                theme={theme}
                layout="joined"
                surface="none"
                itemStyle="plain"
                hoverEffect="glide"
                indicator="pill"
                size="md"
                bounce={0.16}
                stretch={0.14}
                collapse="auto"
                ariaLabel="Main navigation"
                className="kawn-pill-nav"
              />
            </div>

            <span
              aria-hidden="true"
              className="relative z-10 hidden h-6 w-px shrink-0 sm:block"
              style={{ background: divider }}
            />

            <div className="relative z-10 flex shrink-0 items-center gap-0.5 sm:gap-1">
              <CircleButton bare aria-label="Search exhibits" onClick={() => setSearchOpen(true)}>
                <Search size={18} />
              </CircleButton>

              {/* Where this goes depends on whether there is an account yet.
                  `user` is null until /auth/me answers, so a visitor who is in
                  fact signed in sees "Sign in" for the moment that takes - the
                  alternative is sending a signed-out visitor to a dashboard
                  that would only bounce them back here. */}
              <CircleButton
                as={Link}
                to={user ? '/dashboard' : '/login'}
                bare
                aria-label={user ? 'My account' : 'Sign in'}
              >
                <User size={18} />
              </CircleButton>

              <div className="relative inline-flex">
                <CircleButton
                  as={Link}
                  to="/cart"
                  bare
                  aria-label={`Shopping cart, ${count} item${count === 1 ? '' : 's'}`}
                >
                  <ShoppingCart size={18} />
                </CircleButton>
                {count > 0 && (
                  <span className="keep-white pointer-events-none absolute -right-0.5 -top-0.5 z-20 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-gradient-to-br from-[#ffffff] via-[#e8c48d] to-[#d49b57] px-1 text-[10px] font-bold text-[#0c3640] shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_4px_12px_rgba(224,169,94,0.5)]">
                    {count}
                  </span>
                )}
              </div>

              <CircleButton
                bare
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
                onClick={toggleTheme}
              >
                {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              </CircleButton>
            </div>
          </div>
        </div>
      </header>
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  )
}
