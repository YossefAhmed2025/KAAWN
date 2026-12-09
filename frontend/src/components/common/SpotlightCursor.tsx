import useSpotlightEffect from '../../hooks/useSpotlightEffect'
import { useTheme } from '../../store'

/**
 * Theme-aware cursor spotlight overlay:
 * - Dark mode: bright silver-lavender spotlight with subtle midnight veil
 * - Light mode: soft purple-silver glow with zero dark veil
 */
export default function SpotlightCursor() {
  const theme = useTheme((s) => s.theme)
  const isLight = theme === 'light'

  const canvasRef = useSpotlightEffect({
    spotlightSize: 220,
    spotlightIntensity: 0.85,
    fadeSpeed: 0.12,
    glowColor: isLight ? '94, 82, 153' : '226, 229, 240',
    overlayColor: '18, 17, 36',
    overlayOpacity: isLight ? 0 : 0.18,
    pulseSpeed: 2600,
  })

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[60] hidden h-full w-full md:block"
    />
  )
}
