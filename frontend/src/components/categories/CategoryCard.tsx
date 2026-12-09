import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import ProductArt from '../art/ProductArt'
import SpotlightCard from '../reactbits/SpotlightCard'
import type { Category } from '../../types'

interface Props {
  category: Category
  className?: string
  showDescription?: boolean
}

export default function CategoryCard({ category, className = '', showDescription = true }: Props) {
  return (
    <SpotlightCard className={`group lift relative isolate rounded-3xl border border-line bg-card/60 ${className}`}>
      <Link
        to={`/category/${category.slug}`}
        aria-label={`Browse ${category.name}`}
        className="relative flex h-full min-h-[210px] flex-col justify-end p-6"
      >
        <div className="absolute inset-0 -z-10 transition-transform duration-700 group-hover:scale-110">
          <ProductArt kind={category.kind} accent={category.accent} scene title={category.name} />
        </div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#17152F] via-[#17152F]/75 to-transparent" />
        <div className="keep-white flex items-end justify-between gap-3">
          <div>
            <span className="tech-label mb-1.5 inline-block text-[10px] text-[#D2BFFF]">Collection</span>
            <h3 className="font-display text-lg font-semibold leading-tight text-white sm:text-xl">
              {category.name}
            </h3>
            {showDescription && (
              <p className="mt-1.5 line-clamp-2 text-sm text-[#D8D3EC]">{category.description}</p>
            )}
          </div>
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/20 bg-[#252344]/85 text-white transition group-hover:border-[#D2BFFF] group-hover:bg-[#9B8AE6]/40">
            <ChevronRight size={18} className="transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </Link>
    </SpotlightCard>
  )
}
