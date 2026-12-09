import type { ReactNode } from 'react'

interface Props { title: string; subtitle?: string; eyebrow?: string; children?: ReactNode }

export default function PageHeader({ title, subtitle, eyebrow, children }: Props) {
  return (
    <header className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="tech-label mb-2 text-xs text-neon">{eyebrow}</p>}
        <h1 className="font-display text-3xl font-bold sm:text-5xl">{title}</h1>
        {subtitle && <p className="mt-3 max-w-2xl text-muted">{subtitle}</p>}
      </div>
      {children}
    </header>
  )
}
