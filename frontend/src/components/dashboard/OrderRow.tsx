import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import ProductArt from '../art/ProductArt'
import StatusBadge from './StatusBadge'
import { formatDate, formatPrice } from '../../utils/format'
import type { Order } from '../../types'

export default function OrderRow({ order }: { order: Order }) {
  return (
    <Link to={`/dashboard/orders/${order.id}`} className="glass lift flex items-center gap-4 rounded-3xl p-4">
      <div className="flex -space-x-5">
        {order.items.slice(0, 3).map((i) => (
          <div key={i.productId} className="h-14 w-20 overflow-hidden rounded-xl border-2 border-bg2"><ProductArt kind={i.kind} accent={i.accent} /></div>
        ))}
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-semibold">#{order.id}</p>
        <p className="truncate text-xs text-muted">{formatDate(order.placedAt)} · {order.items.reduce((n, i) => n + i.quantity, 0)} item(s)</p>
      </div>
      <div className="hidden text-right sm:block"><p className="font-bold">{formatPrice(order.total)}</p><StatusBadge order={order} /></div>
      <ChevronRight size={18} className="text-muted" />
    </Link>
  )
}
