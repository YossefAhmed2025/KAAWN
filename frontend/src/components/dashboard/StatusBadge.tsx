import { STATUS_LABEL, type OrderStatus } from '../../lib/orders'

/**
 * Cancelled is red rather than another cool tint: it is the one status that
 * means something stopped, and it should not read as "a later shade of
 * shipped" when the eye skims a column of these.
 */
const tones: Record<OrderStatus, string> = {
  PENDING: 'bg-sky-500/15 text-sky-200',
  CONFIRMED: 'bg-violet/25 text-violet-100',
  PROCESSING: 'bg-amber-400/15 text-amber-200',
  SHIPPED: 'bg-cyan-400/15 text-cyan-200',
  DELIVERED: 'bg-emerald-400/15 text-emerald-200',
  CANCELLED: 'bg-red-500/15 text-red-200',
}

export default function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${tones[status]}`}>
      {STATUS_LABEL[status]}
    </span>
  )
}
