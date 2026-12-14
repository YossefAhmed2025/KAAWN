import type { ReactNode } from 'react'
import BlurText from '../reactbits/BlurText'

interface Props {
  title: string
  subtitle?: string
  eyebrow?: string
  children?: ReactNode
}

export default function PageHeader({ title, subtitle, eyebrow, children }: Props) {
  return (
    <header className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="tech-label mb-2 text-xs text-neon">{eyebrow}</p>}
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">
          <BlurText text={title} delay={55} />
        </h1>
        {subtitle && <p className="mt-3 max-w-2xl text-muted">{subtitle}</p>}
      </div>
      {children}
    </header>
  )
}
