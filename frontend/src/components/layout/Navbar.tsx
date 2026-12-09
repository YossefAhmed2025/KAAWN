import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { Menu, Moon, Search, ShoppingCart, Sun, User, X } from 'lucide-react'
import Logo from '../common/Logo'
import SearchOverlay from './SearchOverlay'
import { selectCartCount, useCart, useTheme } from '../../store'

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/categories', label: 'Categories' },
  { to: '/exhibition', label: 'Exhibition' },
  { to: '/dashboard', label: 'Dashboard' },
]

export default function Navbar() {
  const [openPath, setOpenPath] = useState<string | null>(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const count = useCart(selectCartCount)
  const theme = useTheme((s) => s.theme)
  const toggleTheme = useTheme((s) => s.toggle)
  const { pathname } = useLocation()
  // the mobile menu is open only for the page it was opened on, so navigating closes it
  const open = openPath === pathname
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `rounded-full px-4 py-1.5 text-sm font-medium transition ${isActive ? 'bg-brand/20 text-white shadow-[0_0_0_1px_rgba(22,119,255,.9),0_0_18px_rgba(22,119,255,.45)]' : 'text-muted hover:text-white'}`

  const iconBtn = 'relative grid h-10 w-10 place-items-center rounded-full text-white/90 transition hover:bg-white/10 hover:text-neon'

  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${scrolled || open ? 'border-b border-line bg-bg/85 backdrop-blur-xl' : 'bg-transparent'}`}>
        <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6" aria-label="Main">
          <Logo />
          <ul className="hidden items-center gap-1 md:flex">
            {links.map((l) => <li key={l.to}><NavLink to={l.to} end={l.end} className={linkCls}>{l.label}</NavLink></li>)}
          </ul>
          <div className="flex items-center gap-1">
            <button type="button" className={iconBtn} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} title={theme === 'dark' ? 'Light mode' : 'Dark mode'} onClick={toggleTheme}>
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button type="button" className={iconBtn} aria-label="Search" onClick={() => setSearchOpen(true)}><Search size={19} /></button>
            <NavLink to="/dashboard" className={iconBtn} aria-label="My account"><User size={19} /></NavLink>
            <NavLink to="/cart" className={iconBtn} aria-label={`Shopping cart, ${count} item${count === 1 ? '' : 's'}`}>
              <ShoppingCart size={19} />
              {count > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-gradient-to-r from-electric to-violet px-1 text-[11px] font-bold">{count}</span>}
            </NavLink>
            <button type="button" className={`${iconBtn} md:hidden`} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpenPath(open ? null : pathname)}>
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </nav>
        {open && (
          <ul className="mx-auto flex max-w-7xl flex-col gap-1 px-4 pb-4 md:hidden">
            {links.map((l) => (
              <li key={l.to}><NavLink to={l.to} end={l.end} className={({ isActive }) => `block rounded-2xl px-4 py-3 text-base font-medium ${isActive ? 'bg-brand/20 text-white' : 'text-muted'}`}>{l.label}</NavLink></li>
            ))}
          </ul>
        )}
      </header>
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  )
}
