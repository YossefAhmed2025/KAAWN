import type { ReactNode } from 'react'
import { Info, TriangleAlert } from 'lucide-react'
import { STATUS_LABEL, type OrderStatus } from '../lib/orders'

/* ───────────────────────── status ───────────────────────── */

/**
 * Cancelled is the only warm tone. Everything else is a stage of the same
 * journey and reads as one family; cancelled is the journey stopping, and it
 * has to be findable by eye in a column of fifty rows.
 */
const statusTone: Record<OrderStatus, string> = {
  PENDING: 'bg-sky-400/15 text-sky-200',
  CONFIRMED: 'bg-indigo-400/15 text-indigo-200',
  PROCESSING: 'bg-amber-300/15 text-amber-200',
  SHIPPED: 'bg-teal-300/15 text-teal-200',
  DELIVERED: 'bg-emerald-400/15 text-emerald-200',
  CANCELLED: 'bg-red-400/15 text-red-200',
}

/** Bar colours for the status chart, in the same order as ALL_STATUSES. */
export const statusColor: Record<OrderStatus, string> = {
  PENDING: '#7fc4e8',
  CONFIRMED: '#9aa8ef',
  PROCESSING: '#e0a95e',
  SHIPPED: '#6fd2c6',
  DELIVERED: '#6ed79b',
  CANCELLED: '#e07a7a',
}

export function StatusPill({ status }: { status: OrderStatus }) {
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusTone[status]}`}>
      {STATUS_LABEL[status]}
    </span>
  )
}

/* ───────────────────────── figures ───────────────────────── */

export function Tile({
  label,
  value,
  hint,
  tone = 'default',
}: {
  label: string
  value: string
  hint?: string
  tone?: 'default' | 'gold'
}) {
  return (
    <div className="tile p-4">
      <p className="label flex items-center gap-1.5">
        {label}
        <Info size={11} className="opacity-45" />
      </p>
      <p className={`numeral mt-2 text-2xl ${tone === 'gold' ? 'text-[color:var(--color-gold-soft)]' : ''}`}>
        {value}
      </p>
      <p className="mt-1 text-[11px] text-[color:var(--color-faint)]">{hint ?? '—'}</p>
    </div>
  )
}

/** The horizontal ranked bars from the reference's left-hand card. */
export function BarList({
  rows,
  empty,
}: {
  rows: { key: string; label: string; value: number; display: string; color?: string }[]
  empty: string
}) {
  const max = Math.max(1, ...rows.map((r) => r.value))
  const total = rows.reduce((n, r) => n + r.value, 0)

  if (rows.length === 0) {
    return <p className="py-8 text-center text-sm text-[color:var(--color-faint)]">{empty}</p>
  }

  return (
    <ul className="space-y-4">
      {rows.map((row) => (
        <li key={row.key}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="min-w-0 truncate font-medium">{row.label}</span>
            <span className="shrink-0 text-xs text-[color:var(--color-muted)]">
              {row.display}
              <span className="ml-2 text-[color:var(--color-faint)]">
                {total > 0 ? `${((row.value / total) * 100).toFixed(1)}%` : '0%'}
              </span>
            </span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/[0.06]">
            <div
              className="h-full rounded-full"
              style={{
                width: `${Math.max(2, (row.value / max) * 100)}%`,
                background: row.color ?? 'linear-gradient(90deg, #c98f3f, #f0d9b4)',
              }}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}

/** The ring from the reference's right-hand card. Plain SVG, no chart library. */
export function Donut({
  slices,
  total,
  caption,
}: {
  slices: { key: string; value: number; color: string }[]
  total: number
  caption: string
}) {
  const radius = 54
  const circumference = 2 * Math.PI * radius
  const sum = slices.reduce((n, s) => n + s.value, 0)

  let offset = 0

  return (
    <div className="relative grid h-[170px] w-[170px] shrink-0 place-items-center">
      <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90" role="img" aria-label={caption}>
        <circle cx="70" cy="70" r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="16" />
        {sum > 0 && slices.map((slice) => {
          const length = (slice.value / sum) * circumference
          const dash = `${Math.max(0, length - 2)} ${circumference}`
          const element = (
            <circle
              key={slice.key}
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke={slice.color}
              strokeWidth="16"
              strokeDasharray={dash}
              strokeDashoffset={-offset}
              strokeLinecap="butt"
            />
          )
          offset += length
          return element
        })}
      </svg>

      <div className="absolute text-center">
        <p className="numeral text-3xl">{total}</p>
        <p className="text-[11px] text-[color:var(--color-faint)]">{caption}</p>
      </div>
    </div>
  )
}

/* ───────────────────────── states ───────────────────────── */

export function CardHeading({ title, note, icon }: { title: string; note?: string; icon?: ReactNode }) {
  return (
    <div className="mb-5 flex items-start justify-between gap-3">
      <div>
        <h2 className="display text-base">{title}</h2>
        {note && <p className="mt-0.5 text-xs text-[color:var(--color-faint)]">{note}</p>}
      </div>
      {icon && (
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[color:var(--color-line)] text-[color:var(--color-gold)]">
          {icon}
        </span>
      )}
    </div>
  )
}

export function Loading({ rows = 3, height = 'h-24' }: { rows?: number; height?: string }) {
  return (
    <div className="space-y-3" role="status" aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => <div key={i} className={`skeleton ${height}`} />)}
    </div>
  )
}

export function Failed({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="card flex flex-col items-start gap-3 p-6 sm:flex-row sm:items-center">
      <TriangleAlert size={22} className="shrink-0 text-amber-300" />
      <p className="flex-1 text-sm text-[color:var(--color-muted)]">{message}</p>
      <button type="button" className="btn btn-ghost" onClick={onRetry}>Try again</button>
    </div>
  )
}

export function Empty({ icon, title, text, action }: { icon: ReactNode; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center px-6 py-16 text-center">
      <div className="mb-5 grid h-16 w-16 place-items-center rounded-2xl border border-[color:var(--color-line)] text-[color:var(--color-gold)]">
        {icon}
      </div>
      <h3 className="display text-lg">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-[color:var(--color-muted)]">{text}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}
