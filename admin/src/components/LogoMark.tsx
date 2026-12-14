import { useId } from 'react'

/**
 * The official KAWN mark: the faceted K monogram.
 *
 * Same geometry as the storefront's `LogoMark`, carried here rather than
 * imported because Fulfilment is a separate application. It has no light
 * theme to serve, so the gradient is fixed to the gold rather than switching
 * on a theme store the storefront's copy reads from.
 *
 * `useId` for the gradient: several of these can be on one page, and a
 * hard-coded id means every instance paints with the first one's gradient.
 */
export default function LogoMark({ size = 32, className = '' }: { size?: number; className?: string }) {
  const gradient = useId()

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
        <linearGradient id={gradient} x1="12" y1="10" x2="54" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="45%" stopColor="#e8c48d" />
          <stop offset="100%" stopColor="#e0a95e" />
        </linearGradient>
      </defs>

      {/*
        The monogram is not centred in its own 64 unit box - it runs x 13 to 53
        and y 9 to 50 - so it is recentred here. Dropped into a round badge
        without this it sits visibly high and to the left.
      */}
      <g transform="translate(32 32) scale(0.92) translate(-33 -29.5)">
        {/* Left chamfered vertical pillar */}
        <path d="M13 19L23 9V31L13 41V19Z" fill={`url(#${gradient})`} />
        {/* Sweeping diagonal upper-right arm */}
        <path d="M13 46L34 25H51L43 33H35.5L18.5 50L13 46Z" fill={`url(#${gradient})`} />
        {/* Lower-left faceted triangle */}
        <path d="M26 44L32.5 37.5L39 44H26Z" fill={`url(#${gradient})`} fillOpacity="0.85" />
        {/* Lower-right angled leg */}
        <path d="M35.5 35H43.5L53 50H42.5L35.5 35Z" fill={`url(#${gradient})`} />
      </g>
    </svg>
  )
}
