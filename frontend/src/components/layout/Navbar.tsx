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
          <div className="pointer-events-auto min-w-0 flex-1">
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
              highlightColor={
                theme === 'light'
                  ? 'linear-gradient(145deg, rgba(255, 255, 255, 0.46) 0%, rgba(255, 255, 255, 0.14) 55%, rgba(255, 255, 255, 0.28) 100%)'
                  : 'linear-gradient(145deg, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0.03) 55%, rgba(212, 216, 232, 0.12) 100%)'
              }
              highlightTextColor={theme === 'light' ? '#17152f' : '#ffffff'}
              collapse="auto"
              ariaLabel="Main navigation"
              className="kawn-pill-nav w-full"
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

            <CircleButton
              as={Link}
              to="/dashboard"
              barColor={barColor}
              aria-label="My account"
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
                <span className="keep-white pointer-events-none absolute -right-1 -top-1 z-20 grid h-5 min-w-5 place-items-center rounded-full bg-gradient-to-br from-[#ffffff] via-[#e4e7f4] to-[#c5c0e6] px-1 text-[10px] font-bold text-[#17152f] shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_4px_12px_rgba(212,216,232,0.5)]">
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
