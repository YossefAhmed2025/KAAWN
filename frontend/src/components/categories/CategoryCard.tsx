import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import ProductStage from '../art/ProductStage'
import ProductModelPreview from '../products/ProductModelPreview'
import SpotlightCard from '../reactbits/SpotlightCard'
import { getProductsByCategory } from '../../data/products'
import type { Category } from '../../types'

interface Props {
  category: Category
  className?: string
  showDescription?: boolean
}

export default function CategoryCard({ category, className = '', showDescription = true }: Props) {
  const representative = getProductsByCategory(category.id)[0]

  return (
    <SpotlightCard className={`group lift relative isolate rounded-3xl border border-line bg-card/60 ${className}`}>
      <Link
        to={`/category/${category.slug}`}
        aria-label={`Browse ${category.name}`}
        className="relative flex h-full min-h-[210px] flex-col justify-end p-6"
      >
        <div className="absolute inset-0 -z-10 transition-transform duration-700 group-hover:scale-110">
          {representative
            ? <ProductModelPreview product={representative} scene />
            : <ProductStage accent={category.accent} loading={false} label={category.name} />}
        </div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0c3640] via-[#0c3640]/75 to-transparent" />
        <div className="keep-white flex items-end justify-between gap-3">
          <div>
            <span className="tech-label mb-1.5 inline-block text-[10px] text-[#f0cf9c]">Collection</span>
            <h3 className="font-display text-lg font-semibold leading-tight text-white sm:text-xl">
              {category.name}
            </h3>
            {showDescription && (
              <p className="mt-1.5 line-clamp-2 text-sm text-[#ddd0bb]">{category.description}</p>
            )}
          </div>
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/20 bg-[#125260]/85 text-white transition group-hover:border-[#f0cf9c] group-hover:bg-[#e0a95e]/40">
            <ChevronRight size={18} className="transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </Link>
    </SpotlightCard>
  )
}
