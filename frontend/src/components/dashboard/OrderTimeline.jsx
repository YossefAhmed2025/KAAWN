import { Check, XCircle } from 'lucide-react'
import { ORDER_STEPS, orderStepIndex } from '../../lib/orders'

/**
 * Where an order has got to.
 *
 * This used to run off a timer - the demo advanced an order through four
 * stages on its own, so a tracker showed "Shipped" for something nobody had
 * touched. The stages now come from the order's real status, which only an
 * admin moves.
 *
 * Only `createdAt` and `updatedAt` are recorded per order, so a completed step
 * cannot be given its own timestamp without inventing one. The current step
 * carries the last-updated time and the rest stay unlabelled, which is honest
 * about what the record actually knows.
 */
export default function OrderTimeline({ order }) {
  if (order.status === 'CANCELLED') {
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-red-400/30 bg-red-500/10 p-4">
        <XCircle size={20} className="mt-0.5 shrink-0 text-red-300" />
        <div>
          <p className="font-semibold text-red-200">Order cancelled</p>
          <p className="text-sm text-muted">
            Cancelled on{' '}
            {new Date(order.updatedAt).toLocaleString('en-US', {
              month: 'short',
              day: 'numeric',
              hour: 'numeric',
              minute: '2-digit',
            })}
            . Any reserved stock has been returned.
          </p>
        </div>
      </div>
    )
  }
  const current = orderStepIndex(order.status)
  const complete = current === ORDER_STEPS.length - 1
  return (
    <div>
      <ol className="relative grid grid-cols-5" aria-label="Order tracking">
        {ORDER_STEPS.map((step, i) => {
          const done = i < current || (i === current && complete)
          const isCurrent = i === current && !complete
          return (
            <li
              key={step.key}
              className="relative flex flex-col items-center text-center"
              aria-current={isCurrent ? 'step' : undefined}
            >
              {i > 0 && (
                <span
                  className={`absolute right-1/2 top-5 h-0.5 w-full ${i <= current ? 'bg-electric shadow-[0_0_10px_rgba(0,200,255,.7)]' : 'bg-line'}`}
                  aria-hidden="true"
                />
              )}
              <span
                className={`relative z-10 grid h-10 w-10 place-items-center rounded-full border-2 bg-bg2 ${done ? 'border-electric text-electric' : isCurrent ? 'border-neon text-neon shadow-[0_0_18px_rgba(0,229,255,.7)]' : 'border-line text-muted'}`}
              >
                {done ? (
                  <Check size={18} />
                ) : (
                  <span className={`h-2.5 w-2.5 rounded-full ${isCurrent ? 'bg-neon' : 'bg-line'}`} />
                )}
                {isCurrent && (
                  <span
                    className="absolute inset-0 animate-[pulse-ring_2s_ease-out_infinite] rounded-full border border-neon"
                    aria-hidden="true"
                  />
                )}
              </span>
              <p className={`mt-2 text-[11px] font-semibold sm:text-sm ${i <= current ? 'text-white' : 'text-muted'}`}>
                {step.label}
              </p>
              <p className="text-[10px] text-muted sm:text-xs">
                {i === 0
                  ? new Date(order.createdAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })
                  : i === current
                    ? new Date(order.updatedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })
                    : i < current
                      ? 'Done'
                      : 'Pending'}
              </p>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
