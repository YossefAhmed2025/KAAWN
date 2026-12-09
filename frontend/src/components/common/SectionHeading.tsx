import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

interface Props { eyebrow: string; title: string; to?: string; linkLabel?: string }

export default function SectionHeading({ eyebrow, title, to, linkLabel = 'View all' }: Props) {
  return (
    <div className="mb-8 flex items-end justify-between gap-4">
      <div>
        <p className="tech-label mb-2 text-[11px] text-neon">{eyebrow}</p>
        <h2 className="font-display text-2xl font-bold sm:text-4xl">{title}</h2>
      </div>
      {to && (
        <Link to={to} className="group hidden shrink-0 items-center gap-2 text-sm font-semibold text-electric hover:text-white sm:flex">
          {linkLabel} <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  )
}
