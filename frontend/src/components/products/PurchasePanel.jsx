import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Minus, Plus, ShoppingCart } from 'lucide-react'
import Button from '../common/Button'
import FavoriteButton from '../common/FavoriteButton'
import { useCart, useToasts } from '../../store'
export default function PurchasePanel({ product }) {
  const [qty, setQty] = useState(1)
  const [justAdded, setJustAdded] = useState(false)
  const add = useCart((s) => s.add)
  const push = useToasts((s) => s.push)
  const onAdd = () => {
    add(product.id, qty)
    push(`${qty} × ${product.name} added to your cart`)
    setJustAdded(true)
    window.setTimeout(() => setJustAdded(false), 1800)
  }
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div
          className="flex items-center rounded-full border border-line bg-card/80"
          role="group"
          aria-label="Quantity"
        >
          <button
            type="button"
            aria-label="Decrease quantity"
            disabled={qty <= 1}
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            className="grid h-12 w-12 place-items-center rounded-full hover:bg-white/10 disabled:opacity-40"
          >
            <Minus size={16} />
          </button>
          <span className="w-10 text-center font-semibold" aria-live="polite">
            {qty}
          </span>
          <button
            type="button"
            aria-label="Increase quantity"
            disabled={qty >= 10}
            onClick={() => setQty((q) => Math.min(10, q + 1))}
            className="grid h-12 w-12 place-items-center rounded-full hover:bg-white/10 disabled:opacity-40"
          >
            <Plus size={16} />
          </button>
        </div>
        <Button size="lg" className="min-w-[200px] flex-1" onClick={onAdd}>
          {justAdded ? (
            <>
              <Check size={18} /> Added
            </>
          ) : (
            <>
              <ShoppingCart size={18} /> Add to Cart
            </>
          )}
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <FavoriteButton productId={product.id} productName={product.name} variant="full" />
        {justAdded && (
          <Link to="/cart" className="text-sm font-semibold text-electric hover:text-white">
            View cart →
          </Link>
        )}
      </div>
    </div>
  )
}
