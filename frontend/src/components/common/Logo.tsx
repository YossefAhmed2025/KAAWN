import { useId } from 'react'
import { Link } from 'react-router-dom'
import { useTheme } from '../../store'

interface LogoMarkProps {
  size?: number
  className?: string
}

/**
 * Official KAWN geometric faceted 'K' monogram.
 * Adapts its metallic gradient for crisp contrast in both Dark and Light modes.
 */
export function LogoMark({ size = 34, className = '' }: LogoMarkProps) {
  const gradId = useId()
  const theme = useTheme((s) => s.theme)
  const isLight = theme === 'light'

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="12" y1="10" x2="54" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isLight ? '#483D82' : '#FFFFFF'} />
          <stop offset="45%" stopColor={isLight ? '#6B58B8' : '#E4E7F4'} />
          <stop offset="100%" stopColor={isLight ? '#242144' : '#9B8AE6'} />
        </linearGradient>
      </defs>
      {/* Left chamfered vertical pillar */}
      <path d="M13 19L23 9V31L13 41V19Z" fill={`url(#${gradId})`} />
      {/* Sweeping diagonal upper-right arm */}
      <path d="M13 46L34 25H51L43 33H35.5L18.5 50L13 46Z" fill={`url(#${gradId})`} />
      {/* Lower-left faceted triangle */}
      <path d="M26 44L32.5 37.5L39 44H26Z" fill={`url(#${gradId})`} fillOpacity="0.85" />
      {/* Lower-right angled leg */}
      <path d="M35.5 35H43.5L53 50H42.5L35.5 35Z" fill={`url(#${gradId})`} />
    </svg>
  )
}

/**
 * Official KAWN wordmark featuring the signature chevron 'A' (Λ).
 */
export function LogoWordmark({ className = 'h-4 w-auto' }: { className?: string }) {
  const gradId = useId()
  const theme = useTheme((s) => s.theme)
  const isLight = theme === 'light'

  return (
    <svg
      viewBox="0 0 180 28"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="180" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isLight ? '#242144' : '#F8F9FC'} />
          <stop offset="100%" stopColor={isLight ? '#5E5299' : '#C5C0E6'} />
        </linearGradient>
      </defs>
      {/* K */}
      <path d="M4 3H8.5V13.2L19.5 3H25.2L13.5 13.8L25.8 25H19.8L8.5 14.5V25H4V3Z" fill={`url(#${gradId})`} />
      {/* Chevron A (Λ) */}
      <path d="M48 25H43.2L55.2 3H59.8L71.8 25H66.9L57.5 7.4L48 25Z" fill={`url(#${gradId})`} />
      {/* W */}
      <path d="M89 3H93.8L100.2 19.2L106.8 3H111.2L117.8 19.2L124.2 3H129L120 25H115.6L109 9.2L102.4 25H98L89 3Z" fill={`url(#${gradId})`} />
      {/* N */}
      <path d="M148 25V3H152.6L168.5 19.2V3H173V25H168.4L152.5 8.8V25H148Z" fill={`url(#${gradId})`} />
    </svg>
  )
}

interface LogoProps {
  to?: string
  stacked?: boolean
  size?: number
  className?: string
}

export default function Logo({ to = '/', stacked = false, size = 34, className = '' }: LogoProps) {
  const content = stacked ? (
    <span className={`inline-flex flex-col items-center gap-3 ${className}`}>
      <LogoMark size={size} />
      <LogoWordmark className="h-5 w-auto" />
    </span>
  ) : (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark size={size} />
      <LogoWordmark className="h-[15px] w-auto sm:h-[17px]" />
    </span>
  )

  return (
    <Link to={to} className="group inline-flex items-center transition-opacity hover:opacity-90" aria-label="KAWN home">
      {content}
    </Link>
  )
}
