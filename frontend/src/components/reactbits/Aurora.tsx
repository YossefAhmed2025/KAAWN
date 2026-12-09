import type { CSSProperties } from 'react'

interface AuroraProps {
  className?: string
  intensity?: 'subtle' | 'medium'
}

/**
 * React Bits-inspired Aurora atmospheric background.
 * Renders deep indigo, muted purple, and soft lavender orbital glows
 * without heavy WebGL shaders, respecting prefers-reduced-motion.
 */
export default function Aurora({ className = '', intensity = 'medium' }: AuroraProps) {
  const alpha = intensity === 'medium' ? 0.28 : 0.16

  const glowStyle: CSSProperties = {
    background: `
      radial-gradient(62% 55% at 74% 38%, rgba(170, 160, 213, ${alpha}), transparent 66%),
      radial-gradient(48% 48% at 24% 64%, rgba(124, 107, 196, ${alpha * 0.85}), transparent 68%),
      radial-gradient(44% 42% at 50% 10%, rgba(210, 191, 255, ${alpha * 0.5}), transparent 70%)
    `,
  }

  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden="true">
      <div className="absolute inset-0 transition-opacity duration-700" style={glowStyle} />
      {/* Subtle orbital arc inspired by the KAWN hero reference */}
      <div
        className="absolute right-[-14%] top-[8%] h-[46rem] w-[46rem] rounded-full border border-neon/20 opacity-70"
        style={{
          boxShadow: '0 0 80px -12px rgba(170, 160, 213, 0.25), inset 0 0 60px -18px rgba(210, 191, 255, 0.16)',
        }}
      />
      <div className="absolute right-[-22%] top-[2%] h-[60rem] w-[60rem] rounded-full border border-electric/10 opacity-50" />
    </div>
  )
}
