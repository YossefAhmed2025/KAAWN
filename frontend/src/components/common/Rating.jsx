import { Star } from 'lucide-react'
import { formatCount } from '../../utils/format'
export default function Rating({ rating, reviews }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <div className="flex" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star
            key={i}
            size={16}
            className={i <= Math.round(rating) ? 'fill-amber-400 text-amber-400' : 'text-slate-600'}
          />
        ))}
      </div>
      <span className="font-semibold text-white">{rating.toFixed(1)}</span>
      {reviews !== undefined && <span className="text-muted">({formatCount(reviews)} reviews)</span>}
      <span className="sr-only">Rated {rating.toFixed(1)} out of 5</span>
    </div>
  )
}
