import { useEffect, useRef, useState } from 'react'

interface BlurTextProps {
  text: string
  delay?: number
  animateBy?: 'words' | 'chars'
  direction?: 'top' | 'bottom'
  className?: string
  highlightLast?: boolean
  highlightClassName?: string
}

/**
 * React Bits BlurText — staggered blur-to-focus text entrance.
 * Uses IntersectionObserver + CSS transitions and respects prefers-reduced-motion.
 */
export default function BlurText({
  text,
  delay = 70,
  animateBy = 'words',
  direction = 'bottom',
  className = '',
  highlightLast = false,
  highlightClassName = 'text-gradient',
}: BlurTextProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const [visible, setVisible] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
  )

  useEffect(() => {
    if (visible) return
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.01 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [visible])

  const parts = animateBy === 'words' ? text.split(' ') : text.split('')
  const yOffset = direction === 'top' ? '-10px' : '12px'

  return (
    <span ref={ref} className={`inline-flex flex-wrap ${className}`}>
      {parts.map((part, i) => {
        const isLast = i === parts.length - 1
        return (
          <span
            key={`${part}-${i}`}
            className={highlightLast && isLast ? highlightClassName : undefined}
            style={{
              display: 'inline-block',
              opacity: visible ? 1 : 0,
              filter: visible ? 'blur(0px)' : 'blur(8px)',
              transform: visible ? 'translateY(0)' : `translateY(${yOffset})`,
              transition: `opacity 0.6s cubic-bezier(0.22, 1, 0.36, 1) ${i * delay}ms, filter 0.6s cubic-bezier(0.22, 1, 0.36, 1) ${i * delay}ms, transform 0.6s cubic-bezier(0.22, 1, 0.36, 1) ${i * delay}ms`,
            }}
          >
            {part === ' ' ? '\u00A0' : part}
            {animateBy === 'words' && i < parts.length - 1 && '\u00A0'}
          </span>
        )
      })}
    </span>
  )
}
