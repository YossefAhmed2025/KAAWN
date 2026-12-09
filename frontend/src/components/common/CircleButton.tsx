import { useRef, type ElementType, type ReactNode } from 'react'
import { useTheme } from '../../store'

interface CircleButtonProps {
  as?: ElementType
  children: ReactNode
  className?: string
  size?: 'sm' | 'md'
  barColor?: string
  onPointerEnter?: (e: React.PointerEvent<HTMLElement>) => void
  [key: string]: unknown
}

/**
 * Circular glass button matching PillNav's logo orb:
 * frosted glass surface, lit inner rim, and 360° icon spin on hover.
 */
export default function CircleButton({
  as: Component = 'button',
  children,
  className = '',
  size = 'md',
  barColor,
  onPointerEnter,
  ...rest
}: CircleButtonProps) {
  const iconRef = useRef<HTMLSpanElement>(null)
  const theme = useTheme((s) => s.theme)
  const isLight = theme === 'light'

  const dim = size === 'sm' ? 'h-9 w-9' : 'h-11 w-11'
  const surface =
    barColor ??
    (isLight
      ? 'linear-gradient(145deg, rgba(255, 255, 255, 0.38), rgba(255, 255, 255, 0.16))'
      : 'linear-gradient(145deg, rgba(255, 255, 255, 0.12), rgba(255, 255, 255, 0.04))')
  const edge = isLight ? 'rgba(255, 255, 255, 0.55)' : 'rgba(255, 255, 255, 0.24)'
  const rim = isLight ? 'rgba(255, 255, 255, 0.95)' : 'rgba(255, 255, 255, 0.62)'
  const shadow = isLight
    ? '0 14px 32px -12px rgba(23, 21, 47, 0.18), 0 4px 12px -6px rgba(23, 21, 47, 0.1)'
    : '0 16px 36px -14px rgba(10, 8, 28, 0.72), 0 4px 12px -6px rgba(10, 8, 28, 0.45)'

  const handleEnter = (e: React.PointerEvent<HTMLElement>) => {
    onPointerEnter?.(e)
    const el = iconRef.current
    if (!el || e.pointerType === 'touch' || el.getAnimations().length) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    el.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], {
      duration: 900,
      easing: 'cubic-bezier(0.65, 0, 0.25, 1)',
    })
  }

  return (
    <Component
      onPointerEnter={handleEnter}
      className={`group relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full transition-transform duration-300 hover:scale-105 ${dim} ${
        isLight ? 'text-[#17152F]' : 'text-[#F8F9FC]'
      } ${className}`}
      style={{
        background: surface,
        boxShadow: shadow,
        backdropFilter: 'blur(16px) saturate(2) contrast(1.06)',
        WebkitBackdropFilter: 'blur(16px) saturate(2) contrast(1.06)',
      }}
      {...(Component === 'button' && rest.type === undefined ? { type: 'button' } : null)}
      {...rest}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-[1px] bottom-[52%] rounded-full"
        style={{
          background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.36) 0%, transparent 100%)',
        }}
      />
      <span ref={iconRef} className="relative z-10 grid place-items-center">
        {children}
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full"
        style={{
          boxShadow: `inset 0 0 0 1px ${edge}, inset 0 1.5px 0 ${rim}, inset 0 -1px 0 rgba(255, 255, 255, 0.16)`,
        }}
      />
    </Component>
  )
}
