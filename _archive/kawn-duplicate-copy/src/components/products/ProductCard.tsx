import { Link } from 'react-router-dom'
import { ArrowRight, Box, ShoppingCart, Star } from 'lucide-react'
import ProductArt from '../art/ProductArt'
import FavoriteButton from '../common/FavoriteButton'
import { useCart, useToasts } from '../../store'
import { discountPercent, formatPrice } from '../../utils/format'
import type { Product } from '../../types'

export default function ProductCard({ product }: { product: Product }) {
  const off = discountPercent(product.price, product.originalPrice)
  const href = `/product/${product.slug}`
  const add = useCart((s) => s.add)
  const push = useToasts((s) => s.push)

  const handleQuickAdd = () => {
    add(product.id, 1)
    push(`${product.name} added to cart`)
  }

  return (
    <article className="glass lift group relative flex flex-col overflow-hidden rounded-3xl">
      {/* Top accent hairline */}
      <div
        aria-hidden="true"
        className="h-0.5 w-full opacity-80 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: `linear-gradient(90deg, transparent, ${product.accent}, transparent)` }}
      />

      {/* Visual stage */}
      <div className="relative aspect-[4/3] overflow-hidden">
        <Link to={href} aria-label={`View ${product.name}`} tabIndex={-1} className="block h-full">
          <div className="h-full transition-transform duration-700 group-hover:scale-105">
            <ProductArt kind={product.kind} accent={product.accent} title={product.name} />
          </div>
        </Link>

        {/* Subtle bottom gradient for badge legibility */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/45 to-transparent"
        />

        {/* Top badges & favorite */}
        <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between">
          <div className="flex flex-col items-start gap-1.5">
            {product.has3D && (
              <Link
                to={`/exhibition/${product.slug}`}
                className="keep-white pointer-events-auto inline-flex items-center gap-1 rounded-full border border-electric/60 bg-slate-950/75 px-2.5 py-1 text-[11px] font-bold tracking-wider text-white backdrop-blur transition hover:border-neon hover:bg-brand/60"
              >
                <Box size={12} className="text-electric" />
                3D VIEW
              </Link>
            )}
            {product.badge && (
              <span className="keep-white rounded-full bg-violet/90 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-sm backdrop-blur">
                {product.badge}
              </span>
            )}
          </div>
          <FavoriteButton productId={product.id} productName={product.name} className="pointer-events-auto" />
        </div>

        {/* Rating pill */}
        <div className="keep-white pointer-events-none absolute bottom-2.5 left-3 inline-flex items-center gap-1 rounded-full border border-white/15 bg-slate-950/70 px-2.5 py-0.5 text-xs font-medium text-white backdrop-blur">
          <Star size={12} className="fill-amber-400 text-amber-400" />
          <span>{product.rating.toFixed(1)}</span>
          <span className="text-white/60">({product.reviews.toLocaleString()})</span>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-lg font-semibold tracking-tight">
          <Link to={href} className="transition hover:text-neon">
            {product.name}
          </Link>
        </h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted">{product.tagline}</p>

        {/* Key specs preview */}
        {product.specs.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {product.specs.slice(0, 2).map((spec) => (
              <span
                key={spec.label}
                className="rounded-lg border border-line bg-bg2/60 px-2 py-0.5 text-[11px] font-medium text-muted"
              >
                <span className="opacity-70">{spec.label}:</span> {spec.value}
              </span>
            ))}
          </div>
        )}

        {/* Price */}
        <div className="mt-4 flex items-baseline gap-2">
          <span className="font-display text-xl font-bold">{formatPrice(product.price)}</span>
          {off > 0 && <span className="text-xs text-muted line-through">{formatPrice(product.originalPrice!)}</span>}
          {off > 0 && (
            <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-500">
              -{off}%
            </span>
          )}
        </div>

        {/* Actions */}
        <div className="mt-4 flex items-center gap-2">
          <Link
            to={href}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-brand/70 bg-brand/15 px-4 py-2.5 text-sm font-semibold transition hover:border-neon hover:bg-brand/30 hover:shadow-[0_0_20px_rgba(0,200,255,.3)]"
          >
            View Details <ArrowRight size={15} />
          </Link>
          <button
            type="button"
            onClick={handleQuickAdd}
            aria-label={`Add ${product.name} to cart`}
            title="Add to cart"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-bg2/70 transition hover:border-neon hover:bg-brand/25 hover:text-neon"
          >
            <ShoppingCart size={16} />
          </button>
        </div>
      </div>
    </article>
  )
}
