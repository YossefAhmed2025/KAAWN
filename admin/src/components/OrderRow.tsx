import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { StatusPill } from './pieces'
import { formatDateTime, formatPrice, itemCount, type Order } from '../lib/orders'

export default function OrderRow({ order, action }: { order: Order; action?: React.ReactNode }) {
  return (
    <div className="card hoverable flex items-center gap-4 p-4">
      <Link to={`/orders/${order.id}`} className="flex min-w-0 flex-1 items-center gap-4">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[color:var(--color-line)] text-xs font-bold text-[color:var(--color-gold-soft)]">
          {itemCount(order)}
        </span>

        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold">#{order.orderNumber}</span>
          <span className="block truncate text-xs text-[color:var(--color-muted)]">
            {order.user?.fullName ?? order.shippingAddress.fullName}
            {' · '}
            {order.shippingAddress.city}, {order.shippingAddress.country}
          </span>
        </span>

        <span className="hidden shrink-0 text-right text-xs text-[color:var(--color-faint)] lg:block">
          {formatDateTime(order.createdAt)}
        </span>

        <span className="shrink-0 text-right">
          <span className="numeral block text-sm">{formatPrice(order.total)}</span>
          <StatusPill status={order.status} />
        </span>
      </Link>

      {action ?? (
        <Link to={`/orders/${order.id}`} aria-label={`Open order ${order.orderNumber}`}>
          <ChevronRight size={18} className="text-[color:var(--color-faint)]" />
        </Link>
      )}
    </div>
  )
}
