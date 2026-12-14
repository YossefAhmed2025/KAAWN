import { useMemo } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { PackageSearch } from 'lucide-react'
import PageHeader from '../components/common/PageHeader'
import SearchBar from '../components/common/SearchBar'
import EmptyState from '../components/common/EmptyState'
import Button from '../components/common/Button'
import ProductCard from '../components/products/ProductCard'
import { categories, getCategoryBySlug } from '../data/categories'
import { products } from '../data/products'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import NotFound from './NotFound'
const sortOptions = [
  {
    value: 'popularity',
    label: 'Popularity',
  },
  {
    value: 'price-asc',
    label: 'Price: Low to High',
  },
  {
    value: 'price-desc',
    label: 'Price: High to Low',
  },
  {
    value: 'newest',
    label: 'Newest',
  },
]
const isSort = (v) => sortOptions.some((o) => o.value === v)
export default function ProductListing() {
  const { slug } = useParams()
  const [params, setParams] = useSearchParams()
  const category = getCategoryBySlug(slug)
  const q = params.get('q') ?? ''
  const sortParam = params.get('sort')
  const sort = isSort(sortParam) ? sortParam : 'popularity'
  useDocumentTitle(category ? category.name : 'All Products')
  const setParam = (key, value) => {
    const next = new URLSearchParams(params)
    if (value && !(key === 'sort' && value === 'popularity')) next.set(key, value)
    else next.delete(key)
    setParams(next, {
      replace: true,
    })
  }
  const visible = useMemo(() => {
    const term = q.trim().toLowerCase()
    const list = products.filter(
      (p) =>
        (!category || p.categoryId === category.id) &&
        (!term || p.name.toLowerCase().includes(term) || p.tagline.toLowerCase().includes(term)),
    )
    const sorted = [...list]
    switch (sort) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price)
        break
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price)
        break
      case 'newest':
        sorted.sort((a, b) => b.releasedAt.localeCompare(a.releasedAt))
        break
      default:
        sorted.sort((a, b) => b.popularity - a.popularity)
    }
    return sorted
  }, [category, q, sort])
  if (slug && !category) return <NotFound message="That category doesn’t exist in the exhibition." />
  const chip = (active) =>
    `shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition ${active ? 'border-neon bg-brand/25 text-white' : 'border-line text-muted hover:border-electric hover:text-white'}`
  return (
    <div className="mx-auto max-w-7xl px-4 pb-8 pt-28 sm:px-6">
      <PageHeader
        eyebrow={category ? 'Category' : 'The Collection'}
        title={category ? category.name : 'All Innovations'}
        subtitle={
          category ? category.tagline : 'Every exhibit in the KAWN collection, from flying cars to nano-medicine.'
        }
      />

      <nav aria-label="Category filter" className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
        <Link to="/products" className={chip(!category)}>
          All
        </Link>
        {categories.map((c) => (
          <Link key={c.id} to={`/category/${c.slug}`} className={chip(c.id === category?.id)}>
            {c.name}
          </Link>
        ))}
      </nav>

      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchBar
          value={q}
          onChange={(v) => setParam('q', v)}
          placeholder={category ? `Search in ${category.name}…` : 'Search all products…'}
          className="flex-1"
        />
        <label className="flex items-center gap-2 text-sm text-muted">
          <span className="whitespace-nowrap">Sort by:</span>
          <select
            value={sort}
            onChange={(e) => setParam('sort', e.target.value)}
            className="rounded-full border border-line bg-card px-4 py-3 text-sm text-ink focus:border-neon focus:outline-none"
          >
            {sortOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <p className="mb-5 text-sm text-muted" aria-live="polite">
        {visible.length} {visible.length === 1 ? 'product' : 'products'}
      </p>

      {visible.length === 0 ? (
        <EmptyState
          icon={<PackageSearch size={28} />}
          title="No products found"
          text="Try a different search term or explore another category."
          action={
            <Button
              variant="outline"
              onClick={() =>
                setParams(
                  {},
                  {
                    replace: true,
                  },
                )
              }
            >
              Clear search
            </Button>
          }
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  )
}
