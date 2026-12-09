interface ShinyTextProps {
  text: string
  className?: string
  speed?: number
}

/**
 * React Bits ShinyText — subtle lavender metallic light sweep across text.
 * Uses CSS theme tokens so it remains crisp in both Dark and Light modes.
 */
export default function ShinyText({ text, className = '', speed = 5 }: ShinyTextProps) {
  return (
    <span
      className={`inline-block bg-clip-text text-transparent ${className}`}
      style={{
        backgroundImage:
          'linear-gradient(110deg, var(--color-muted) 30%, var(--color-neon) 50%, var(--color-muted) 70%)',
        backgroundSize: '220% 100%',
        animation: `shiny-sweep ${speed}s linear infinite`,
      }}
    >
      {text}
    </span>
  )
}
