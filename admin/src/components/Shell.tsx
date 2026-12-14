import { useState, type ReactNode } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { Bell, ChevronDown, ClipboardList, LayoutGrid, LogOut, Truck } from 'lucide-react'
import LogoMark from './LogoMark'
import { PERIODS, type PeriodKey } from '../lib/orders'
import { signOut } from '../lib/auth'
import { useAuth } from '../hooks/useAuth'

/**
 * The frame every page sits in.
 *
 * Structure follows the reference: a narrow icon rail pinned down the left,
 * then a thin top bar carrying the breadcrumb on one side and the controls on
 * the other, then the page. The rail is icons only - this app has three
 * destinations and labels would be the widest thing in a column that exists
 * to be narrow - so every item carries a title and an accessible name.
 */

const destinations = [
  { to: '/', label: 'Overview', icon: LayoutGrid, end: true },
  { to: '/orders', label: 'Orders', icon: ClipboardList, end: false },
  { to: '/shipping', label: 'Shipping', icon: Truck, end: false },
]

function Rail() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const initial = (user?.fullName ?? 'K').trim().charAt(0).toUpperCase()

  return (
    <nav
      aria-label="Sections"
      className="rail sticky top-4 m-4 flex h-[calc(100svh-2rem)] w-[4.5rem] shrink-0 flex-col items-center gap-2 py-4"
    >
      {/* The official mark, on the dark badge it is drawn for. On the gold
          rail the monogram would be gold-on-gold without it. */}
      <div
        className="grid h-11 w-11 place-items-center rounded-2xl bg-[color:var(--color-rail)]"
        title="KAWN Fulfilment"
      >
        <LogoMark size={26} />
      </div>

      <div className="mt-4 flex flex-col gap-2">
        {destinations.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className="rail-item" title={label} aria-label={label}>
            <Icon size={19} strokeWidth={1.9} />
          </NavLink>
        ))}
      </div>

      <div className="mt-auto flex flex-col items-center gap-3">
        <span
          className="grid h-10 w-10 place-items-center rounded-full border border-[#092d36]/35 text-sm font-semibold text-[#092d36]"
          title={user?.email ?? ''}
        >
          {initial}
        </span>
        <button
          type="button"
          className="rail-item"
          title="Sign out"
          aria-label="Sign out"
          onClick={async () => { await signOut(); navigate('/login', { replace: true }) }}
        >
          <LogOut size={19} strokeWidth={1.9} />
        </button>
      </div>
    </nav>
  )
}

function PeriodPicker({ value, onChange }: { value: PeriodKey; onChange: (next: PeriodKey) => void }) {
  const [open, setOpen] = useState(false)
  const current = PERIODS.find((p) => p.key === value) ?? PERIODS[0]

  return (
    <div className="relative">
      <button
        type="button"
        className="btn btn-ghost"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <ChevronDown size={15} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
        {current.label}
      </button>

      {open && (
        <>
          {/* Click-away. A transparent sibling rather than a document listener:
              it closes on the same click that opened something else. */}
          <button
            type="button"
            aria-hidden
            tabIndex={-1}
            className="fixed inset-0 z-10 cursor-default"
            onClick={() => setOpen(false)}
          />
          <ul
            role="listbox"
            className="card absolute right-0 top-[calc(100%+0.5rem)] z-20 w-48 overflow-hidden p-1.5"
          >
            {PERIODS.map((period) => (
              <li key={period.key}>
                <button
                  type="button"
                  role="option"
                  aria-selected={period.key === value}
                  onClick={() => { onChange(period.key); setOpen(false) }}
                  className={`w-full rounded-xl px-3 py-2 text-left text-sm transition ${
                    period.key === value
                      ? 'bg-[color:var(--color-gold)] font-semibold text-[#092d36]'
                      : 'text-[color:var(--color-muted)] hover:bg-white/5 hover:text-[color:var(--color-ink)]'
                  }`}
                >
                  {period.label}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}

export interface ShellProps {
  /** Breadcrumb trail, coarsest first. The last entry is the current page. */
  trail: string[]
  title: string
  /** Shown only where a period actually filters what is on screen. */
  period?: PeriodKey
  onPeriodChange?: (next: PeriodKey) => void
  pendingCount?: number
  children: ReactNode
}

export default function Shell({
  trail,
  title,
  period,
  onPeriodChange,
  pendingCount = 0,
  children,
}: ShellProps) {
  const navigate = useNavigate()

  return (
    <div className="flex min-h-svh">
      <Rail />

      <div className="min-w-0 flex-1">
        <header className="flex flex-wrap items-center justify-between gap-4 px-6 py-5 lg:px-9">
          <div className="flex items-center gap-3">
            {period && onPeriodChange && <PeriodPicker value={period} onChange={onPeriodChange} />}

            <button
              type="button"
              onClick={() => navigate('/orders?status=PENDING')}
              className="relative grid h-10 w-10 place-items-center rounded-full border border-[color:var(--color-line)] text-[color:var(--color-muted)] transition hover:text-[color:var(--color-ink)]"
              aria-label={pendingCount > 0 ? `${pendingCount} order(s) awaiting action` : 'No orders awaiting action'}
              title={pendingCount > 0 ? `${pendingCount} awaiting action` : 'Nothing awaiting action'}
            >
              <Bell size={17} strokeWidth={1.9} />
              {pendingCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-[color:var(--color-gold)] px-1 text-[11px] font-bold text-[#092d36]">
                  {pendingCount > 99 ? '99+' : pendingCount}
                </span>
              )}
            </button>
          </div>

          <div className="text-right">
            <p className="label flex items-center justify-end gap-2">
              {trail.map((crumb, i) => (
                <span key={crumb} className={i === trail.length - 1 ? 'text-[color:var(--color-gold-soft)]' : ''}>
                  {i > 0 && <span className="mr-2 opacity-50">/</span>}
                  {crumb}
                </span>
              ))}
            </p>
            <h1 className="display mt-1 text-2xl">{title}</h1>
          </div>
        </header>

        <main className="px-6 pb-12 lg:px-9">{children}</main>
      </div>
    </div>
  )
}
