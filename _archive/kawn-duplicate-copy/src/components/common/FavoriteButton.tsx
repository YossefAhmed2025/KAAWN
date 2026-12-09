import { Heart } from 'lucide-react'
import { useFavorites, useToasts } from '../../store'

interface Props { productId: string; productName: string; variant?: 'icon' | 'full'; className?: string }

export default function FavoriteButton({ productId, productName, variant = 'icon', className = '' }: Props) {
  const active = useFavorites((s) => s.ids.includes(productId))
  const toggle = useFavorites((s) => s.toggle)
  const push = useToasts((s) => s.push)

  const onClick = (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation()
    toggle(productId)
    push(active ? `${productName} removed from favorites` : `${productName} added to favorites`, 'info')
  }

  if (variant === 'full') {
    return (
      <button type="button" onClick={onClick} aria-pressed={active}
        className={`inline-flex items-center justify-center gap-2 rounded-full border px-5 py-3 text-sm font-semibold transition ${active ? 'border-pink-400/60 bg-pink-500/15 text-pink-200' : 'border-line bg-white/5 text-white hover:border-neon'} ${className}`}>
        <Heart size={18} className={active ? 'fill-pink-400 text-pink-400' : ''} />
        {active ? 'In Favorites' : 'Add to Favorites'}
      </button>
    )
  }
  return (
    <button type="button" onClick={onClick} aria-pressed={active} aria-label={active ? `Remove ${productName} from favorites` : `Add ${productName} to favorites`}
      className={`grid h-9 w-9 place-items-center rounded-full border border-line bg-bg/60 backdrop-blur transition hover:border-neon ${className}`}>
      <Heart size={17} className={active ? 'fill-pink-400 text-pink-400' : 'text-white'} />
    </button>
  )
}
