import { useRef, type ReactNode } from 'react'

interface ClickSparkProps {
  children: ReactNode
  sparkColor?: string
  sparkCount?: number
  sparkRadius?: number
  className?: string
}

/**
 * React Bits ClickSpark — lightweight canvas-free DOM spark burst on click.
 * Respects prefers-reduced-motion.
 */
export default function ClickSpark({
  children,
  sparkColor = '#f0cf9c',
  sparkCount = 8,
  sparkRadius = 32,
  className = '',
}: ClickSparkProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const container = containerRef.current
    if (!container) return

    const rect = container.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    for (let i = 0; i < sparkCount; i++) {
      const angle = (Math.PI * 2 * i) / sparkCount
      const tx = Math.cos(angle) * sparkRadius
      const ty = Math.sin(angle) * sparkRadius
      const spark = document.createElement('span')
      spark.setAttribute('aria-hidden', 'true')
      spark.style.position = 'absolute'
      spark.style.left = `${x}px`
      spark.style.top = `${y}px`
      spark.style.width = '7px'
      spark.style.height = '2px'
      spark.style.borderRadius = '999px'
      spark.style.background = sparkColor
      spark.style.pointerEvents = 'none'
      spark.style.zIndex = '50'
      spark.style.transform = `translate(-50%, -50%) rotate(${(angle * 180) / Math.PI}deg)`
      spark.style.transition = 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease'
      spark.style.opacity = '1'
      container.appendChild(spark)

      requestAnimationFrame(() => {
        spark.style.transform = `translate(calc(-50% + ${tx}px), calc(-50% + ${ty}px)) rotate(${(angle * 180) / Math.PI}deg) scaleX(0.4)`
        spark.style.opacity = '0'
      })

      window.setTimeout(() => spark.remove(), 450)
    }
  }

  return (
    <div ref={containerRef} onClick={handleClick} className={`relative inline-block ${className}`}>
      {children}
    </div>
  )
}
