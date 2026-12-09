import type { ReactNode } from 'react'

export default function EmptyState({ icon, title, text, action, asPage = false }: { icon: ReactNode; title: string; text: string; action?: ReactNode; asPage?: boolean }) {
  const Heading = asPage ? 'h1' : 'h3'
  return (
    <div className="glass flex flex-col items-center rounded-3xl px-6 py-16 text-center">
      <div className="mb-5 grid h-16 w-16 place-items-center rounded-2xl border border-line bg-brand/10 text-electric">{icon}</div>
      <Heading className="font-display text-xl font-semibold">{title}</Heading>
      <p className="mt-2 max-w-md text-sm text-muted">{text}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}
