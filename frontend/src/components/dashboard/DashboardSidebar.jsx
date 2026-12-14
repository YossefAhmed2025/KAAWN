import { NavLink } from 'react-router-dom'
import { Heart, LayoutDashboard, LogOut, Package, Settings } from 'lucide-react'
const items = [
  {
    to: '/dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    end: true,
  },
  {
    to: '/dashboard/orders',
    label: 'My Orders',
    icon: Package,
  },
  {
    to: '/dashboard/favorites',
    label: 'Favorites',
    icon: Heart,
  },
  {
    to: '/dashboard/settings',
    label: 'Settings',
    icon: Settings,
  },
]
export default function DashboardSidebar({ onLogout }) {
  const cls = ({ isActive }) =>
    `flex shrink-0 items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition ${isActive ? 'bg-brand/25 text-white shadow-[0_0_0_1px_rgba(22,119,255,.8),0_0_18px_rgba(22,119,255,.35)]' : 'text-muted hover:bg-white/5 hover:text-white'}`
  return (
    <nav aria-label="Dashboard" className="glass rounded-3xl p-2 lg:sticky lg:top-24 lg:p-3">
      <ul className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
        {items.map(({ to, label, icon: Icon, end }) => (
          <li key={to} className="shrink-0 lg:shrink">
            <NavLink to={to} end={end} className={cls}>
              <Icon size={18} />
              {label}
            </NavLink>
          </li>
        ))}

        <li className="shrink-0 lg:mt-2 lg:border-t lg:border-line lg:pt-2">
          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-muted transition hover:bg-red-500/10 hover:text-red-300"
          >
            <LogOut size={18} />
            Logout
          </button>
        </li>
      </ul>
    </nav>
  )
}
