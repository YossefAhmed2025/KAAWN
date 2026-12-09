import { STATUS_STEPS, getOrderStepIndex } from '../../utils/format'
import { useNow } from '../../hooks/useNow'
import type { Order } from '../../types'

const tones = [
  'border border-line bg-brand/15 text-neon',
  'border border-neon/25 bg-violet/25 text-neon',
  'border border-electric/30 bg-electric/15 text-white',
  'border border-neon/40 bg-neon/20 text-neon',
]

export default function StatusBadge({ order }: { order: Order }) {
  const idx = getOrderStepIndex(order, useNow(5000))
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${tones[idx]}`}>{STATUS_STEPS[idx].label}</span>
}
