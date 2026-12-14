import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import ProductStage from '../art/ProductStage'
import ProductModelPreview from '../products/ProductModelPreview'
import StatusBadge from './StatusBadge'
import { getProductById } from '../../data/products'
import { formatPrice } from '../../utils/format'
import { itemCount, money, type Order } from '../../lib/orders'

/**
 * One order in a list.
 *
 * `to` is a prop because the same row serves the customer's own order list and
 * the admin's: identical record, different place to open it.
 */
export default function OrderRow({ order, to }: { order: Order; to?: string }) {
  return (
    <Link
      to={to ?? `/dashboard/orders/${order.id}`}
      className="glass lift flex items-center gap-4 rounded-3xl p-4"
    >
      <div className="flex -space-x-5">
        {order.items.slice(0, 3).map((item) => {
          // Product ids are shared between the catalogue and the database, so
          // a line item can be matched back to the 3D model it was bought from.
          const product = item.productId ? getProductById(item.productId) : undefined
          return (
            <div
              key={item.id}
              className="relative h-14 w-20 overflow-hidden rounded-xl border-2 border-bg2"
            >
              {product ? <ProductModelPreview product={product} /> : <ProductStage loading={false} />}
            </div>
          )
        })}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">#{order.orderNumber}</p>
        <p className="truncate text-xs text-muted">
          {new Date(order.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
          {' · '}
          {itemCount(order)} item(s)
          {order.user ? ` · ${order.user.fullName}` : ''}
        </p>
      </div>

      <div className="hidden text-right sm:block">
        <p className="font-bold">{formatPrice(money(order.total))}</p>
        <StatusBadge status={order.status} />
      </div>

      <ChevronRight size={18} className="text-muted" />
    </Link>
  )
}
