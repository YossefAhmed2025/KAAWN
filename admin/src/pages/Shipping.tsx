import { useCallback, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, PackageCheck, Truck } from 'lucide-react'
import Shell from '../components/Shell'
import { Empty, Failed, Loading, StatusPill } from '../components/pieces'
import { useAsync, usePoll } from '../hooks/useAsync'
import { ApiError } from '../lib/api'
import {
  formatDateTime,
  formatPrice,
  itemCount,
  listOrders,
  setOrderStatus,
  type Order,
  type OrderStatus,
} from '../lib/orders'

/**
 * The dispatch desk.
 *
 * Three queues, in the order the work actually happens: accept what has just
 * come in, pack what has been accepted, hand over what has been packed. Each
 * card carries the one button that moves it to the next queue, because the
 * point of this view is clearing a pile, not inspecting a record - the order
 * number still opens the full page for that.
 */

const QUEUES: { status: OrderStatus; title: string; note: string; next: OrderStatus; action: string }[] = [
  {
    status: 'PENDING',
    title: 'Awaiting acceptance',
    note: 'Just arrived from the storefront.',
    next: 'CONFIRMED',
    action: 'Accept',
  },
  {
    status: 'CONFIRMED',
    title: 'Ready to pack',
    note: 'Accepted, not yet picked.',
    next: 'PROCESSING',
    action: 'Start packing',
  },
  {
    status: 'PROCESSING',
    title: 'Ready to hand over',
    note: 'Packed and waiting for the courier.',
    next: 'SHIPPED',
    action: 'Mark shipped',
  },
]

function QueueCard({
  order,
  action,
  busy,
  onAdvance,
}: {
  order: Order
  action: string
  busy: boolean
  onAdvance: () => void
}) {
  const address = order.shippingAddress

  return (
    <li className="card p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Link to={`/orders/${order.id}`} className="block truncate font-semibold hover:text-[color:var(--color-gold-soft)]">
            #{order.orderNumber}
          </Link>
          <p className="truncate text-xs text-[color:var(--color-muted)]">
            {order.user?.fullName ?? address.fullName}
          </p>
        </div>
        <span className="numeral shrink-0 text-sm">{formatPrice(order.total)}</span>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-[color:var(--color-faint)]">
        {address.street}, {address.city}
        <br />
        {address.country} · {address.phone}
      </p>

      <div className="mt-3 flex items-center justify-between gap-3 text-xs text-[color:var(--color-faint)]">
        <span>{itemCount(order)} unit(s)</span>
        <span>{formatDateTime(order.createdAt)}</span>
      </div>

      {order.paymentMethod === 'CASH_ON_DELIVERY' && order.paymentStatus !== 'PAID' && (
        <p className="mt-3 rounded-xl border border-[color:var(--color-line)] bg-white/[0.03] px-3 py-2 text-[11px] text-[color:var(--color-muted)]">
          Collect {formatPrice(order.total)} on delivery.
        </p>
      )}

      <button type="button" className="btn btn-primary mt-4 w-full" disabled={busy} onClick={onAdvance}>
        {busy ? 'Saving…' : action}
      </button>
    </li>
  )
}

export default function Shipping() {
  const [busyId, setBusyId] = useState<string | null>(null)
  const [actionError, setActionError] = useState('')

  // One request per queue: the API filters by a single status, and three small
  // reads are cheaper and clearer than one big read filtered in the browser.
  const load = useCallback(async () => {
    const results = await Promise.all(
      QUEUES.map((queue) => listOrders({ status: queue.status, limit: 50, sort: 'oldest' })),
    )
    return results.map((result) => result.items)
  }, [])

  const { data, loading, error, reload } = useAsync(load, [])
  usePoll(reload)

  const queues = useMemo(() => data ?? [[], [], []], [data])
  const pendingCount = queues[0]?.length ?? 0
  const totalWaiting = queues.reduce((n, list) => n + list.length, 0)

  const advance = async (order: Order, next: OrderStatus) => {
    setBusyId(order.id)
    setActionError('')
    try {
      await setOrderStatus(order.id, next)
      await reload()
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Could not update that order.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <Shell trail={['KAWN', 'Fulfilment', 'Shipping']} title="Shipping" pendingCount={pendingCount}>
      <div className="space-y-6">
        <section className="panel overflow-hidden">
          <div className="hero-art relative">
            <span className="hero-mark" aria-hidden="true">KAWN</span>
            <div className="relative flex flex-wrap items-end justify-between gap-6 p-7 lg:p-9">
              <div className="card bg-[color:var(--color-rail)]/80 px-6 py-5 backdrop-blur">
                <p className="label">On the desk</p>
                <p className="numeral mt-1 text-4xl text-[color:var(--color-gold-soft)]">{totalWaiting}</p>
                <p className="mt-1 text-xs text-[color:var(--color-faint)]">orders to move</p>
              </div>

              <div className="text-right">
                <p className="label">KAWN Fulfilment</p>
                <h2 className="display mt-1 text-3xl lg:text-4xl">Dispatch</h2>
                <p className="mt-2 max-w-md text-sm text-[color:var(--color-muted)]">
                  Work left to right. Each card moves to the next column when you act on it.
                </p>
              </div>
            </div>
          </div>
        </section>

        {actionError && <Failed message={actionError} onRetry={reload} />}

        {error ? <Failed message={error} onRetry={reload} />
          : loading && !data ? <Loading rows={3} height="h-64" />
          : totalWaiting === 0 ? (
            <Empty
              icon={<CheckCircle2 size={26} />}
              title="The desk is clear"
              text="Nothing is waiting to be accepted, packed or handed over. New orders appear here automatically."
            />
          ) : (
            <div className="grid gap-5 lg:grid-cols-3">
              {QUEUES.map((queue, i) => {
                const list = queues[i] ?? []
                const Icon = i === 0 ? PackageCheck : i === 1 ? PackageCheck : Truck

                return (
                  <section key={queue.status} className="min-w-0">
                    <div className="mb-3 flex items-start justify-between gap-3">
                      <div>
                        <h2 className="display flex items-center gap-2 text-base">
                          <Icon size={16} className="text-[color:var(--color-gold)]" />
                          {queue.title}
                        </h2>
                        <p className="mt-0.5 text-xs text-[color:var(--color-faint)]">{queue.note}</p>
                      </div>
                      <span className="numeral shrink-0 rounded-full border border-[color:var(--color-line)] px-2.5 py-1 text-xs">
                        {list.length}
                      </span>
                    </div>

                    {list.length === 0 ? (
                      <p className="card px-4 py-8 text-center text-xs text-[color:var(--color-faint)]">
                        Empty — <StatusPill status={queue.status} /> queue is clear.
                      </p>
                    ) : (
                      <ul className="space-y-3">
                        {list.map((order) => (
                          <QueueCard
                            key={order.id}
                            order={order}
                            action={queue.action}
                            busy={busyId === order.id}
                            onAdvance={() => advance(order, queue.next)}
                          />
                        ))}
                      </ul>
                    )}
                  </section>
                )
              })}
            </div>
          )}
      </div>
    </Shell>
  )
}
