import { useCallback, useEffect, useState, type ComponentProps } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  FolderKanban,
  Home as HomeIcon,
  Info,
  Mail,
  Moon,
  Search,
  ShoppingCart,
  Sun,
  User,
} from 'lucide-react'
import { LogoMark } from '../common/Logo'
import CircleButton from '../common/CircleButton'
import PillNav, { type PillNavItem } from '../reactbits/PillNav'
import SearchOverlay from './SearchOverlay'
import { selectCartCount, useCart, useTheme } from '../../store'
import { useAuth } from '../../store/auth'

const navItems: PillNavItem[] = [
  { label: 'Home', href: '/', icon: <HomeIcon /> },
  { label: 'About', href: '/#about', icon: <Info /> },
  { label: 'Collections', href: '/categories', icon: <FolderKanban /> },
  { label: 'Contact', href: '/#contact', icon: <Mail /> },
]

const SECTION_HREF = {
  home: '/',
  about: '/#about',
  contact: '/#contact',
} as const

type HomeSectionId = keyof typeof SECTION_HREF

function RouterLink({ href = '/', ...rest }: { href?: string } & Omit<ComponentProps<typeof Link>, 'to'>) {
  return <Link to={href} {...rest} />
}

export default function Navbar() {
  const [searchOpen, setSearchOpen] = useState(false)
  const user = useAuth((s) => s.user)
  const [scrolled, setScrolled] = useState(false)
  const [visibleSection, setVisibleSection] = useState<HomeSectionId>('home')
  const count = useCart(selectCartCount)
  const theme = useTheme((s) => s.theme)
  const toggleTheme = useTheme((s) => s.toggle)
  const { pathname } = useLocation()

  const syncSection = useCallback(() => {
    const scrollY = window.scrollY
    setScrolled(scrollY > 24)

    if (pathname !== '/') return

    const atBottom =
      window.innerHeight + scrollY >= document.documentElement.scrollHeight - 72
    const contactEl = document.getElementById('contact')
    if (
      atBottom ||
      (contactEl && contactEl.getBoundingClientRect().top <= window.innerHeight * 0.68)
    ) {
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

    window.addEventListener('scroll', onScroll, { passive: true })

    let observer: IntersectionObserver | null = null
    if (pathname === '/') {
      const els = ['top', 'about', 'contact']
        .map((id) => document.getElementById(id))
        .filter((el): el is HTMLElement => Boolean(el))

      if (els.length > 0) {
        observer = new IntersectionObserver(
          () => syncSection(),
          { threshold: [0, 0.15, 0.35, 0.6], rootMargin: '-88px 0px -25% 0px' },
        )
        els.forEach((el) => observer?.observe(el))
      }
    }

    return () => {
      window.removeEventListener('scroll', onScroll)
      if (raf) cancelAnimationFrame(raf)
      observer?.disconnect()
    }
  }, [pathname, syncSection])

  const activeHref =
    pathname === '/categories' || pathname.startsWith('/category/')
      ? '/categories'
      : pathname === '/'
        ? SECTION_HREF[visibleSection]
        : ''

  const handleItemClick = (
    item: PillNavItem,
    _index: number,
    event: React.MouseEvent<HTMLElement>,
  ) => {
    if (pathname !== '/' || !item.href) return
    const sectionMap: Record<string, string> = {
      '/': 'top',
      '/#about': 'about',
      '/#contact': 'contact',
    }
    const targetId = sectionMap[item.href]
    if (!targetId) return

    event.preventDefault()
    if (targetId === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      setVisibleSection('home')
    } else {
      document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' })
    }
  }

  const barColor =
    theme === 'light'
      ? scrolled
        ? 'rgba(255, 255, 255, 0.34)'
        : 'rgba(255, 255, 255, 0.22)'
      : scrolled
        ? 'rgba(255, 255, 255, 0.09)'
        : 'rgba(255, 255, 255, 0.05)'

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-[80] px-3 pt-3 sm:px-5 sm:pt-4">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          {/* The bar is sized by its labels, not stretched to the container.
              Stretching it made each of the four items ~190px wide, so the
              sliding highlight had to travel (and rubber-band across) a fifth
              of the screen on every hover. */}
          {/*
            No highlightColor is passed: the old override was a near-transparent
            white, so the current page was marked by a colourless blob instead
            of the brand gold the theme already defines. bounce/stretch are well
            below the component defaults (0.3 / 0.5) - at the default the
            highlight smeared from 187px to 288px on every hover.
          */}
          <div className="pointer-events-auto min-w-0">
            <PillNav
              logo={<LogoMark size={24} />}
              logoAlt="KAWN Home"
              logoHref="/"
              items={navItems}
              activeHref={activeHref}
              onItemClick={handleItemClick}
              linkComponent={RouterLink}
              theme={theme}
              layout="split"
              surface="glass"
              itemStyle="plain"
              hoverEffect="glide"
              indicator="pill"
              size="md"
              barColor={barColor}
              bounce={0.16}
              stretch={0.14}
              collapse="auto"
              ariaLabel="Main navigation"
              className="kawn-pill-nav"
            />
          </div>

          <div className="pointer-events-auto flex shrink-0 items-center gap-2">
            <CircleButton
              barColor={barColor}
              aria-label="Search exhibits"
              onClick={() => setSearchOpen(true)}
            >
              <Search size={17} />
            </CircleButton>

            {/* Where this goes depends on whether there is an account yet.
                `user` is null until /auth/me answers, so a visitor who is in
                fact signed in sees "Sign in" for the moment that takes - the
                alternative is sending a signed-out visitor to a dashboard
                that would only bounce them back here. */}
            <CircleButton
              as={Link}
              to={user ? '/dashboard' : '/login'}
              barColor={barColor}
              aria-label={user ? 'My account' : 'Sign in'}
            >
              <User size={17} />
            </CircleButton>

            <div className="relative inline-flex">
              <CircleButton
                as={Link}
                to="/cart"
                barColor={barColor}
                aria-label={`Shopping cart, ${count} item${count === 1 ? '' : 's'}`}
              >
                <ShoppingCart size={17} />
              </CircleButton>
              {count > 0 && (
                <span className="keep-white pointer-events-none absolute -right-1 -top-1 z-20 grid h-5 min-w-5 place-items-center rounded-full bg-gradient-to-br from-[#ffffff] via-[#e8c48d] to-[#d49b57] px-1 text-[10px] font-bold text-[#0c3640] shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_4px_12px_rgba(224,169,94,0.5)]">
                  {count}
                </span>
              )}
            </div>

            <CircleButton
              barColor={barColor}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
              onClick={toggleTheme}
            >
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </CircleButton>
          </div>
        </div>
      </header>
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  )
}
