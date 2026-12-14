import { useRef, useState, type ReactNode } from 'react'

interface SpotlightCardProps {
  children: ReactNode
  className?: string
  spotlightColor?: string
}

const isFinePointer = () =>
  typeof window !== 'undefined' &&
  !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches &&
  window.matchMedia?.('(hover: hover) and (pointer: fine)').matches

/**
 * React Bits SpotlightCard — interactive card with cursor-following radial lavender glow.
 * Skips pointer tracking on touch devices for smooth scrolling.
 */
export default function SpotlightCard({
  children,
  className = '',
  spotlightColor = 'rgba(240, 207, 156, 0.14)',
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const [opacity, setOpacity] = useState(0)

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isFinePointer()) return
    const rect = cardRef.current?.getBoundingClientRect()
    if (!rect) return
    setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top })
  }

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMove}
      onMouseEnter={() => { if (isFinePointer()) setOpacity(1) }}
      onMouseLeave={() => { if (opacity !== 0) setOpacity(0) }}
      className={`relative overflow-hidden ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px transition-opacity duration-300"
        style={{
          opacity,
          background: `radial-gradient(360px circle at ${pos.x}px ${pos.y}px, ${spotlightColor}, transparent 65%)`,
        }}
      />
      {children}
    </div>
  )
}
