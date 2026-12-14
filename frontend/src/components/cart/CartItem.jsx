import { Link } from 'react-router-dom'
import { Minus, Plus, Trash2 } from 'lucide-react'
import ProductModelPreview from '../products/ProductModelPreview'
import { useCart, useToasts } from '../../store'
import { formatPrice } from '../../utils/format'
export default function CartItem({ product, quantity }) {
  const setQuantity = useCart((s) => s.setQuantity)
  const remove = useCart((s) => s.remove)
  const push = useToasts((s) => s.push)
  return (
    <li className="glass flex gap-4 rounded-3xl p-4">
      <Link
        to={`/product/${product.slug}`}
        className="h-24 w-32 shrink-0 overflow-hidden rounded-2xl border border-line sm:h-28 sm:w-40"
        aria-label={`View ${product.name}`}
      >
        <ProductModelPreview product={product} />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link
              to={`/product/${product.slug}`}
              className="block truncate font-display text-lg font-semibold hover:text-neon"
            >
              {product.name}
            </Link>
            <p className="truncate text-sm text-muted">{product.tagline}</p>
          </div>
          <p className="shrink-0 font-bold">{formatPrice(product.price * quantity)}</p>
        </div>
        <div className="flex items-center justify-between gap-3">
          <div
            className="flex items-center rounded-full border border-line bg-card/80"
            role="group"
            aria-label={`Quantity of ${product.name}`}
          >
            <button
              type="button"
              aria-label="Decrease quantity"
              disabled={quantity <= 1}
              onClick={() => setQuantity(product.id, quantity - 1)}
              className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/10 disabled:opacity-40"
            >
              <Minus size={14} />
            </button>
            <span className="w-8 text-center text-sm font-semibold">{quantity}</span>
            <button
              type="button"
              aria-label="Increase quantity"
              disabled={quantity >= 10}
              onClick={() => setQuantity(product.id, quantity + 1)}
              className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/10 disabled:opacity-40"
            >
              <Plus size={14} />
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              remove(product.id)
              push(`${product.name} removed from cart`, 'info')
            }}
            className="inline-flex items-center gap-1.5 text-sm text-muted transition hover:text-red-300"
          >
            <Trash2 size={15} /> Remove
          </button>
        </div>
      </div>
    </li>
  )
}
