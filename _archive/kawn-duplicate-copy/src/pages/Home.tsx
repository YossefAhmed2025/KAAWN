import { Link } from 'react-router-dom'
import { ArrowRight, Box } from 'lucide-react'
import Hero from '../components/home/Hero'
import Features from '../components/home/Features'
import SectionHeading from '../components/common/SectionHeading'
import CategoryCard from '../components/categories/CategoryCard'
import ProductCard from '../components/products/ProductCard'
import ProductArt from '../components/art/ProductArt'
import { ButtonLink } from '../components/common/Button'
import { categories } from '../data/categories'
import { getProductBySlug, products } from '../data/products'
import { formatPrice } from '../utils/format'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

const featuredSlugs = ['skydrive-x1', 'atlas-mate-h1', 'neurolink-halo']

export default function Home() {
  useDocumentTitle()
  const featured = featuredSlugs.map(getProductBySlug).filter((p) => !!p)
  const trending = [...products].sort((a, b) => b.popularity - a.popularity).slice(0, 4)

  return (
    <>
      <Hero />
      <Features />

      <section className="mx-auto mt-24 max-w-7xl px-4 sm:px-6">
        <SectionHeading eyebrow="Featured Innovations" title="Hand-picked from the exhibition" to="/exhibition" linkLabel="Enter exhibition" />
        <div className="grid gap-6 lg:grid-cols-3">
          {featured.map((p, i) => (
            <Link key={p.id} to={`/exhibition/${p.slug}`} className={`glass lift group relative overflow-hidden rounded-3xl ${i === 0 ? 'lg:col-span-2 lg:row-span-1' : ''}`}>
              <div className={`${i === 0 ? 'aspect-[16/8]' : 'aspect-[4/3]'} overflow-hidden`}>
                <div className="h-full transition-transform duration-700 group-hover:scale-105"><ProductArt kind={p.kind} accent={p.accent} title={p.name} /></div>
              </div>
              <div className="flex items-end justify-between gap-4 p-6">
                <div>
                  <span className="mb-2 inline-flex items-center gap-1 rounded-lg border border-electric/50 bg-brand/25 px-2 py-0.5 text-xs font-bold"><Box size={12} /> 3D</span>
                  <h3 className="font-display text-2xl font-semibold">{p.name}</h3>
                  <p className="mt-1 text-sm text-muted">{p.tagline} · from {formatPrice(p.price)}</p>
                </div>
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line transition group-hover:border-neon group-hover:bg-brand/40"><ArrowRight size={18} /></span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-24 max-w-7xl px-4 sm:px-6">
        <SectionHeading eyebrow="Popular Categories" title="Step into the future" to="/categories" linkLabel="All categories" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {categories.slice(0, 4).map((c, i) => (
            <CategoryCard key={c.id} category={c} showDescription={false} className={i === 0 ? 'col-span-2 lg:col-span-2' : ''} />
          ))}
        </div>
      </section>

      <section className="mx-auto mt-24 max-w-7xl px-4 sm:px-6">
        <SectionHeading eyebrow="Trending Products" title="What everyone is talking about" to="/products" linkLabel="Shop all" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {trending.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      <section className="mx-auto mt-24 max-w-7xl px-4 sm:px-6">
        <div className="glass glow-border relative overflow-hidden rounded-[2rem] px-6 py-16 text-center sm:px-16">
          <div className="grid-lines absolute inset-0 -z-0 opacity-70" />
          <div className="relative">
            <p className="tech-label mb-3 text-xs text-neon">The doors are open</p>
            <h2 className="font-display text-3xl font-bold sm:text-5xl">Step inside <span className="text-gradient">tomorrow</span></h2>
            <p className="mx-auto mt-4 max-w-xl text-muted">Walk through the exhibition, inspect every exhibit in 3D and take a piece of the future home.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <ButtonLink to="/exhibition" size="lg">Enter Exhibition <ArrowRight size={18} /></ButtonLink>
              <ButtonLink to="/products" size="lg" variant="ghost">Browse Products</ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
