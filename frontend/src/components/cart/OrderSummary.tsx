import type { ReactNode } from 'react'
import { formatPrice } from '../../utils/format'

interface Line { id: string; name: string; quantity: number; price: number }

export default function OrderSummary({ lines, shipping = 0, children }: { lines: Line[]; shipping?: number; children?: ReactNode }) {
  const subtotal = lines.reduce((n, l) => n + l.price * l.quantity, 0)
  return (
    <aside className="glass glow-border h-fit rounded-3xl p-6" aria-label="Order summary">
      <h2 className="font-display text-xl font-semibold">Order Summary</h2>
      <ul className="mt-4 space-y-2 border-b border-line pb-4 text-sm">
        {lines.map((l) => (
          <li key={l.id} className="flex justify-between gap-3"><span className="min-w-0 truncate text-muted">{l.name} × {l.quantity}</span><span className="shrink-0">{formatPrice(l.price * l.quantity)}</span></li>
        ))}
      </ul>
      <dl className="mt-4 space-y-2 text-sm">
        <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{formatPrice(subtotal)}</dd></div>
        <div className="flex justify-between"><dt className="text-muted">Shipping</dt><dd>{shipping === 0 ? 'Free' : formatPrice(shipping)}</dd></div>
        <div className="flex justify-between border-t border-line pt-3 text-lg font-bold"><dt>Total</dt><dd className="text-electric">{formatPrice(subtotal + shipping)}</dd></div>
      </dl>
      {children && <div className="mt-6">{children}</div>}
    </aside>
  )
}
