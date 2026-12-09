import { Heart } from 'lucide-react'
import Button from './Button'
import CircleButton from './CircleButton'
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
      <Button
        variant="outline"
        onClick={onClick}
        aria-pressed={active}
        className={className}
      >
        <Heart size={18} className={active ? 'fill-pink-400 text-pink-400' : ''} />
        {active ? 'In Favorites' : 'Add to Favorites'}
      </Button>
    )
  }
  return (
    <CircleButton
      size="sm"
      onClick={onClick}
      aria-pressed={active}
      aria-label={active ? `Remove ${productName} from favorites` : `Add ${productName} to favorites`}
      className={className}
    >
      <Heart size={16} className={active ? 'fill-neon text-neon' : ''} />
    </CircleButton>
  )
}
