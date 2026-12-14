import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Box, ShoppingCart } from 'lucide-react'
import ThreeDViewer from '../components/exhibition/ThreeDViewer'
import ViewGallery from '../components/exhibition/ViewGallery'
import ProductModelPreview from '../components/products/ProductModelPreview'
import Button, { ButtonLink } from '../components/common/Button'
import { exhibitionProducts, getProductBySlug } from '../data/products'
import { useCart, useToasts } from '../store'
import { formatPrice } from '../utils/format'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import NotFound from './NotFound'
/**
 * The exhibit `/exhibition` opens on, read from the catalogue instead of
 * written down. This used to be a hardcoded `'skydrive-x1'`, which rotted
 * silently when the products were renamed: the redirect still fired, but
 * landed on a slug nothing matched, so the bare route - the one the navbar
 * links to - answered "that exhibit isn't part of the exhibition".
 */
const DEFAULT_SLUG = exhibitionProducts[0]?.slug
export default function Exhibition() {
  const { slug } = useParams()
  // keyed so camera view state resets whenever the exhibit changes
  return <ExhibitionContent key={slug ?? 'default'} slug={slug} />
}
function ExhibitionContent({ slug }) {
  const [view, setView] = useState('hero')
  const add = useCart((s) => s.add)
  const push = useToasts((s) => s.push)
  const product = getProductBySlug(slug ?? DEFAULT_SLUG)
  useDocumentTitle(product ? `${product.name} · 3D Exhibition` : '3D Exhibition')
  // No slug and nothing to default to means the catalogue carries no 3D
  // exhibit at all; redirecting to `/exhibition/undefined` would only hide that.
  if (!slug)
    return DEFAULT_SLUG ? (
      <Navigate to={`/exhibition/${DEFAULT_SLUG}`} replace />
    ) : (
      <NotFound message="The exhibition has no exhibits yet." />
    )
  if (!product) return <NotFound message="That exhibit isn’t part of the exhibition." />
  if (!product.has3D)
    return <NotFound message={`${product.name} doesn’t have a 3D exhibit yet. You can still view its details.`} />
  return (
    <div className="mx-auto max-w-7xl px-4 pb-8 pt-24 sm:px-6">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <p className="tech-label mb-1 text-[11px] text-neon">3D Interactive View</p>
          <h1 className="font-display text-2xl font-bold sm:text-4xl">The Exhibition</h1>
        </div>
        <ButtonLink to="/products" variant="ghost" size="sm">
          Browse all
        </ButtonLink>
      </div>

      <ThreeDViewer key={product.id} product={product} view={view} onViewChange={setView} />

      <div className="mt-5">
        <ViewGallery product={product} view={view} onChange={setView} />
      </div>

      <div className="glass mt-5 flex flex-col gap-4 rounded-3xl p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-display text-xl font-semibold">{product.name}</p>
          <p className="text-sm text-muted">
            {product.tagline} · <span className="font-semibold text-white">{formatPrice(product.price)}</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <ButtonLink to={`/product/${product.slug}`} variant="outline">
            View Details
          </ButtonLink>
          <Button
            onClick={() => {
              add(product.id, 1)
              push(`${product.name} added to your cart`)
            }}
          >
            <ShoppingCart size={16} /> Add to Cart
          </Button>
        </div>
      </div>

      <section className="mt-10" aria-label="More exhibits">
        <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-semibold">
          <Box size={18} className="text-neon" /> More 3D exhibits
        </h2>
        <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-3 sm:mx-0 sm:px-0">
          {exhibitionProducts.map((p) => (
            <Link
              key={p.id}
              to={`/exhibition/${p.slug}`}
              aria-current={p.id === product.id ? 'page' : undefined}
              className={`w-40 shrink-0 overflow-hidden rounded-2xl border transition sm:w-48 ${p.id === product.id ? 'border-neon shadow-[0_0_18px_rgba(0,229,255,.35)]' : 'border-line opacity-80 hover:opacity-100'}`}
            >
              <div className="aspect-[4/3]">
                <ProductModelPreview product={p} />
              </div>
              <p className="truncate bg-card/80 px-3 py-2 text-sm font-medium">{p.name}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
