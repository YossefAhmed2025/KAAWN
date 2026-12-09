import { Check } from 'lucide-react'
import { STATUS_STEPS, formatDateTime, getOrderStepIndex, stepTimestamp } from '../../utils/format'
import { useNow } from '../../hooks/useNow'
import type { Order } from '../../types'

export default function OrderTimeline({ order }: { order: Order }) {
  const now = useNow(5000)
  const current = getOrderStepIndex(order, now)
  const delivered = current === STATUS_STEPS.length - 1
  return (
    <div>
      <ol className="relative grid grid-cols-4" aria-label="Order tracking">
        {STATUS_STEPS.map((step, i) => {
          const done = i < current || (i === current && delivered)
          const isCurrent = i === current && !delivered
          return (
            <li key={step.key} className="relative flex flex-col items-center text-center" aria-current={isCurrent ? 'step' : undefined}>
              {i > 0 && <span className={`absolute right-1/2 top-5 h-0.5 w-full ${i <= current ? 'bg-electric shadow-[0_0_10px_rgba(0,200,255,.7)]' : 'bg-line'}`} aria-hidden="true" />}
              <span className={`relative z-10 grid h-10 w-10 place-items-center rounded-full border-2 bg-bg2 ${done ? 'border-electric text-electric' : isCurrent ? 'border-neon text-neon shadow-[0_0_18px_rgba(0,229,255,.7)]' : 'border-line text-muted'}`}>
                {done ? <Check size={18} /> : <span className={`h-2.5 w-2.5 rounded-full ${isCurrent ? 'bg-neon' : 'bg-line'}`} />}
                {isCurrent && <span className="absolute inset-0 animate-[pulse-ring_2s_ease-out_infinite] rounded-full border border-neon" aria-hidden="true" />}
              </span>
              <p className={`mt-2 text-xs font-semibold sm:text-sm ${i <= current ? 'text-white' : 'text-muted'}`}>{step.label}</p>
              <p className="text-[10px] text-muted sm:text-xs">{i <= current ? formatDateTime(stepTimestamp(order, i)) : 'Pending'}</p>
            </li>
          )
        })}
      </ol>
      <p className="mt-5 text-xs text-muted">Demo tracking: this order’s status advances automatically so you can preview each stage.</p>
    </div>
  )
}
