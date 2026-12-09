import { STATUS_STEPS, getOrderStepIndex } from '../../utils/format'
import { useNow } from '../../hooks/useNow'
import type { Order } from '../../types'

const tones = ['bg-sky-500/15 text-sky-200', 'bg-violet/25 text-violet-100', 'bg-amber-400/15 text-amber-200', 'bg-emerald-400/15 text-emerald-200']

export default function StatusBadge({ order }: { order: Order }) {
  const idx = getOrderStepIndex(order, useNow(5000))
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${tones[idx]}`}>{STATUS_STEPS[idx].label}</span>
}
