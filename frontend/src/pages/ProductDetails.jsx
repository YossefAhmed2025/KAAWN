import { useParams, Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import ProductGallery from '../components/products/ProductGallery'
import PurchasePanel from '../components/products/PurchasePanel'
import ProductCard from '../components/products/ProductCard'
import Rating from '../components/common/Rating'
import SpecIcon from '../components/common/SpecIcon'
import SectionHeading from '../components/common/SectionHeading'
import { ButtonLink } from '../components/common/Button'
import { getProductBySlug, products } from '../data/products'
import { getCategoryById } from '../data/categories'
import { discountPercent, formatPrice } from '../utils/format'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import NotFound from './NotFound'
export default function ProductDetails() {
  const { slug } = useParams()
  const product = getProductBySlug(slug)
  useDocumentTitle(product?.name)
  if (!product) return <NotFound message="We couldn’t find that product." />
  const category = getCategoryById(product.categoryId)
  const off = discountPercent(product.price, product.originalPrice)
  const related = products.filter((p) => p.categoryId === product.categoryId && p.id !== product.id).slice(0, 3)
  return (
    <div className="mx-auto max-w-7xl px-4 pb-8 pt-28 sm:px-6">
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1 text-sm text-muted">
        <Link to="/categories" className="hover:text-white">
          Categories
        </Link>
        <ChevronRight size={14} />
        {category && (
          <>
            <Link to={`/category/${category.slug}`} className="hover:text-white">
              {category.name}
            </Link>
            <ChevronRight size={14} />
          </>
        )}
        <span className="text-white">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        <ProductGallery key={product.id} product={product} />
        <div>
          <h1 className="font-display text-4xl font-bold sm:text-5xl">{product.name}</h1>
          <p className="mt-1 text-lg text-muted">{product.tagline}</p>
          <div className="mt-4">
            <Rating rating={product.rating} reviews={product.reviews} />
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className="font-display text-4xl font-bold">{formatPrice(product.price)}</span>
            {off > 0 && (
              <>
                <span className="text-lg text-muted line-through">{formatPrice(product.originalPrice)}</span>
                <span className="rounded-full border border-violet/60 bg-violet/25 px-3 py-1 text-xs font-bold">
                  {off}% OFF
                </span>
              </>
            )}
          </div>

          <p className="mt-5 max-w-xl leading-relaxed text-white/85">{product.description}</p>

          <h2 className="mb-3 mt-8 font-display text-lg font-semibold">Key Specifications</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {product.specs.map((s) => (
              <li key={s.label} className="flex items-center gap-3 rounded-2xl border border-line bg-card/60 px-4 py-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand/15 text-neon">
                  <SpecIcon kind={s.icon} />
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-muted">{s.label}</p>
                  <p className="truncate font-semibold">{s.value}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-8">
            <PurchasePanel product={product} />
          </div>

          {!product.has3D && <p className="mt-4 text-sm text-muted">A 3D exhibit for this product is coming soon.</p>}
          {product.has3D && (
            <div className="mt-6">
              <ButtonLink to={`/exhibition/${product.slug}`} variant="outline">
                Open in 3D Exhibition
              </ButtonLink>
            </div>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-24">
          <SectionHeading
            eyebrow="More in this collection"
            title={`Also in ${category?.name}`}
            to={category ? `/category/${category.slug}` : undefined}
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
