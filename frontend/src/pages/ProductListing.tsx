import { useMemo } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ArrowRight, LayoutGrid, PackageSearch } from 'lucide-react'
import PageHeader from '../components/common/PageHeader'
import SearchBar from '../components/common/SearchBar'
import EmptyState from '../components/common/EmptyState'
import Button, { ButtonLink } from '../components/common/Button'
import ProductCard from '../components/products/ProductCard'
import Aurora from '../components/reactbits/Aurora'
import Magnet from '../components/reactbits/Magnet'
import ScrollReveal from '../components/reactbits/ScrollReveal'
import { categories, getCategoryBySlug } from '../data/categories'
import { products } from '../data/products'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import NotFound from './NotFound'

type Sort = 'popularity' | 'price-asc' | 'price-desc' | 'newest'
const sortOptions: { value: Sort; label: string }[] = [
  { value: 'popularity', label: 'Popularity' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'newest', label: 'Newest' },
]
const isSort = (v: string | null): v is Sort => sortOptions.some((o) => o.value === v)

export default function ProductListing() {
  const { slug } = useParams()
  const [params, setParams] = useSearchParams()
  const category = getCategoryBySlug(slug)
  const q = params.get('q') ?? ''
  const sortParam = params.get('sort')
  const sort: Sort = isSort(sortParam) ? sortParam : 'popularity'

  useDocumentTitle(category ? category.name : 'Explore Exhibits')

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value && !(key === 'sort' && value === 'popularity')) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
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

  if (slug && !category) return <NotFound message="That collection doesn’t exist in the exhibition." />

  const chip = (active: boolean) =>
    `shrink-0 rounded-full border px-4 py-2 text-xs font-medium tracking-wide transition ${
      active
        ? 'border-neon/60 bg-brand/25 text-white shadow-[0_0_16px_rgba(210,191,255,0.22)]'
        : 'border-line bg-bg2/50 text-muted hover:border-neon/40 hover:text-white'
    }`

  return (
    <div className="relative overflow-hidden">
      <Aurora intensity="subtle" />
      <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-28 sm:px-6">
        <PageHeader
          eyebrow={category ? 'Collection' : 'Explore the Exhibition'}
          title={category ? category.name : 'Explore Innovations'}
          subtitle={
            category
              ? category.tagline
              : 'Discover autonomous machines, clean energy systems, and intelligent habitats shaping tomorrow.'
          }
        />

        <nav
          aria-label="Category filter"
          className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0"
        >
          <Link to="/products" className={chip(!category)}>
            All Exhibits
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
            placeholder={category ? `Search in ${category.name}…` : 'Search all exhibits…'}
            className="flex-1"
          />
          <label className="flex items-center gap-2.5 text-sm text-muted">
            <span className="whitespace-nowrap text-xs uppercase tracking-wider">Sort by</span>
            <select
              value={sort}
              onChange={(e) => setParam('sort', e.target.value)}
              className="rounded-full border border-line bg-card/85 px-4 py-3 text-sm text-white backdrop-blur focus:border-neon focus:outline-none"
            >
              {sortOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <p className="mb-5 text-xs uppercase tracking-[0.16em] text-muted" aria-live="polite">
          Showing {visible.length} {visible.length === 1 ? 'exhibit' : 'exhibits'}
        </p>

        {visible.length === 0 ? (
          <EmptyState
            icon={<PackageSearch size={28} />}
            title="No exhibits found"
            text="Try a different search term or browse another collection."
            action={
              <Button variant="outline" onClick={() => setParams({}, { replace: true })}>
                Clear search
              </Button>
            }
          />
        ) : (
          <ScrollReveal>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </ScrollReveal>
        )}

        {/* Curated Collections CTA */}
        <ScrollReveal delay={100}>
          <section
            aria-label="Explore Collections"
            className="glass glow-border relative mt-16 overflow-hidden rounded-3xl p-8 sm:p-10"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full blur-3xl"
              style={{ background: 'radial-gradient(circle, rgba(210, 191, 255, 0.22), transparent 70%)' }}
            />
            <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div className="max-w-xl">
                <span className="tech-label inline-flex items-center gap-2 text-xs text-neon">
                  <LayoutGrid size={14} />
                  Curated Exhibition
                </span>
                <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  Discover Curated Collections
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
                  Step into themed rooms organized by discipline — from humanoid robotics and aerial
                  mobility to regenerative energy and smart habitats.
                </p>
              </div>
              <Magnet strength={0.2}>
                <ButtonLink to="/categories" variant="primary" size="lg">
                  <span>Explore Collections</span>
                  <ArrowRight size={16} />
                </ButtonLink>
              </Magnet>
            </div>
          </section>
        </ScrollReveal>
      </div>
    </div>
  )
}
