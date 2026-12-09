import { Link } from 'react-router-dom'
import { ArrowRight, Box, ShoppingCart, Star } from 'lucide-react'
import ProductArt from '../art/ProductArt'
import FavoriteButton from '../common/FavoriteButton'
import CircleButton from '../common/CircleButton'
import { ButtonLink } from '../common/Button'
import SpotlightCard from '../reactbits/SpotlightCard'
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
    <SpotlightCard className="glass lift group relative flex flex-col rounded-3xl">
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
                className="keep-white pointer-events-auto inline-flex items-center gap-1 rounded-full border border-neon/45 bg-[#17152F]/80 px-2.5 py-1 text-[11px] font-bold tracking-wider text-white backdrop-blur transition hover:border-neon hover:bg-brand/40"
              >
                <Box size={12} className="text-neon" />
                3D VIEW
              </Link>
            )}
            {product.badge && (
              <span className="keep-white rounded-full border border-neon/30 bg-[#252344]/90 px-2.5 py-0.5 text-[11px] font-semibold text-neon shadow-sm backdrop-blur">
                {product.badge}
              </span>
            )}
          </div>
          <FavoriteButton productId={product.id} productName={product.name} className="pointer-events-auto" />
        </div>

        {/* Rating pill */}
        <div className="keep-white pointer-events-none absolute bottom-2.5 left-3 inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#17152F]/80 px-2.5 py-0.5 text-xs font-medium text-white backdrop-blur">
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
            <span className="rounded-full bg-neon/15 px-2 py-0.5 text-[11px] font-semibold text-neon">
              -{off}%
            </span>
          )}
        </div>

        {/* Actions */}
        <div className="mt-4 flex items-center gap-2.5">
          <div className="min-w-0 flex-1">
            <ButtonLink to={href} variant="outline" size="sm" full>
              View Details <ArrowRight size={15} />
            </ButtonLink>
          </div>
          <CircleButton
            size="md"
            onClick={handleQuickAdd}
            aria-label={`Add ${product.name} to cart`}
            title="Add to cart"
          >
            <ShoppingCart size={16} />
          </CircleButton>
        </div>
      </div>
    </SpotlightCard>
  )
}
