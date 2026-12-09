import { useRef, useState, type ReactNode } from 'react'

interface TiltedCardProps {
  children: ReactNode
  className?: string
  rotateAmplitude?: number
  scaleOnHover?: number
  glareOpacity?: number
}

const isInteractivePointer = () =>
  typeof window !== 'undefined' &&
  !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches &&
  window.matchMedia?.('(hover: hover) and (pointer: fine)').matches

/**
 * React Bits TiltedCard — 3D perspective tilt + subtle lavender glare on hover.
 * Automatically disabled on touch devices and prefers-reduced-motion.
 */
export default function TiltedCard({
  children,
  className = '',
  rotateAmplitude = 7,
  scaleOnHover = 1.02,
  glareOpacity = 0.16,
}: TiltedCardProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, scale: 1, gx: 50, gy: 50, active: false })

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isInteractivePointer() || !ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width
    const py = (e.clientY - rect.top) / rect.height
    const ry = (px - 0.5) * 2 * rotateAmplitude
    const rx = (0.5 - py) * 2 * rotateAmplitude
    setTilt({
      rx,
      ry,
      scale: scaleOnHover,
      gx: px * 100,
      gy: py * 100,
      active: true,
    })
  }

  const onLeave = () => {
    if (!tilt.active) return
    setTilt({ rx: 0, ry: 0, scale: 1, gx: 50, gy: 50, active: false })
  }

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className={`relative ${className}`}
      style={{ perspective: '900px' }}
    >
      <div
        className="relative h-full w-full overflow-hidden rounded-[inherit]"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale3d(${tilt.scale}, ${tilt.scale}, 1)`,
          transition: tilt.active
            ? 'transform 0.14s cubic-bezier(0.22, 1, 0.36, 1)'
            : 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
          transformStyle: 'preserve-3d',
        }}
      >
        {children}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
          style={{
            opacity: tilt.active ? glareOpacity : 0,
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(210, 191, 255, 0.75), transparent 58%)`,
          }}
        />
      </div>
    </div>
  )
}
