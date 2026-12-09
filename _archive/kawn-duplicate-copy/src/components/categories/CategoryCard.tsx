import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import ProductArt from '../art/ProductArt'
import type { Category } from '../../types'

interface Props { category: Category; className?: string; showDescription?: boolean }

export default function CategoryCard({ category, className = '', showDescription = true }: Props) {
  return (
    <Link to={`/category/${category.slug}`} aria-label={`Browse ${category.name}`}
      className={`group lift relative isolate block overflow-hidden rounded-3xl border border-line ${className}`}>
      <div className="absolute inset-0 -z-10 transition-transform duration-700 group-hover:scale-110">
        <ProductArt kind={category.kind} accent={category.accent} scene title={category.name} />
      </div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-bg via-bg/80 to-transparent" />
      <div className="flex h-full min-h-[190px] flex-col justify-end p-5">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-semibold leading-tight sm:text-xl">{category.name}</h3>
            {showDescription && <p className="mt-1 text-sm text-muted opacity-90 line-clamp-2">{category.description}</p>}
          </div>
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-bg/60 transition group-hover:border-neon group-hover:bg-brand/40">
            <ChevronRight size={18} className="transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  )
}
