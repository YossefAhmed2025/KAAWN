import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Check, TriangleAlert, XCircle } from 'lucide-react'
import Shell from '../components/Shell'
import { CardHeading, Failed, Loading, StatusPill } from '../components/pieces'
import { useAsync } from '../hooks/useAsync'
import { ApiError } from '../lib/api'
import {
  NEXT_STATUSES,
  ORDER_STEPS,
  STATUS_LABEL,
  formatDateTime,
  formatPrice,
  getOrder,
  itemCount,
  orderStepIndex,
  setOrderStatus,
} from '../lib/orders'
export default function OrderDetail() {
  const { id } = useParams()
  const { data: order, loading, error, reload, setData } = useAsync(() => getOrder(id ?? ''), [id])
  const [busy, setBusy] = useState(null)
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [actionError, setActionError] = useState('')
  const move = async (next) => {
    if (!order || busy) return
    setBusy(next)
    setActionError('')
    try {
      setData(await setOrderStatus(order.id, next))
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Could not update that order.')
    } finally {
      setBusy(null)
      setConfirmCancel(false)
    }
  }
  if (loading && !order) {
    return (
      <Shell trail={['KAWN', 'Fulfilment', 'Orders']} title="Order">
        <Loading rows={4} />
      </Shell>
    )
  }
  if (error || !order) {
    return (
      <Shell trail={['KAWN', 'Fulfilment', 'Orders']} title="Order">
        <Failed message={error ?? 'That order could not be loaded.'} onRetry={reload} />
      </Shell>
    )
  }
  const address = order.shippingAddress
  const next = NEXT_STATUSES[order.status]
  const current = orderStepIndex(order.status)
  const cancelled = order.status === 'CANCELLED'
  return (
    <Shell trail={['KAWN', 'Fulfilment', 'Orders', `#${order.orderNumber}`]} title={`#${order.orderNumber}`}>
      <div className="space-y-6">
        <Link
          to="/orders"
          className="inline-block text-sm text-[color:var(--color-gold)] hover:text-[color:var(--color-gold-soft)]"
        >
          ← All orders
        </Link>

        {/* ── progress + actions ── */}
        <section className="card p-6">
          <CardHeading
            title="Progress"
            note={`Placed ${formatDateTime(order.createdAt)} · ${itemCount(order)} unit(s)`}
          />

          {cancelled ? (
            <div className="flex items-start gap-3 rounded-2xl border border-red-400/30 bg-red-500/10 p-4">
              <XCircle size={20} className="mt-0.5 shrink-0 text-red-300" />
              <div>
                <p className="font-semibold text-red-200">Order cancelled</p>
                <p className="text-sm text-[color:var(--color-muted)]">
                  Cancelled on {formatDateTime(order.updatedAt)}. Stock has been returned.
                </p>
              </div>
            </div>
          ) : (
            <ol className="relative grid grid-cols-5" aria-label="Order progress">
              {ORDER_STEPS.map((step, i) => {
                const done = i < current || (i === current && current === ORDER_STEPS.length - 1)
                const isCurrent = i === current && !done
                return (
                  <li
                    key={step.key}
                    className="flex flex-col items-center text-center"
                    aria-current={isCurrent ? 'step' : undefined}
                  >
                    {i > 0 && (
                      <span
                        className="absolute top-5 h-0.5"
                        style={{
                          left: `${((i - 1) / ORDER_STEPS.length) * 100 + 10}%`,
                          width: `${(1 / ORDER_STEPS.length) * 100}%`,
                          background: i <= current ? 'var(--color-gold)' : 'rgba(255,255,255,0.1)',
                        }}
                        aria-hidden
                      />
                    )}
                    <span
                      className="relative z-10 grid h-10 w-10 place-items-center rounded-full border-2"
                      style={{
                        borderColor: i <= current ? 'var(--color-gold)' : 'rgba(255,255,255,0.14)',
                        background: 'var(--color-card)',
                        color: i <= current ? 'var(--color-gold)' : 'var(--color-faint)',
                      }}
                    >
                      {done ? (
                        <Check size={17} />
                      ) : (
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{
                            background: isCurrent ? 'var(--color-gold)' : 'rgba(255,255,255,0.18)',
                          }}
                        />
                      )}
                    </span>
                    <p
                      className={`mt-2 text-[11px] font-semibold sm:text-xs ${i <= current ? '' : 'text-[color:var(--color-faint)]'}`}
                    >
                      {step.label}
                    </p>
                  </li>
                )
              })}
            </ol>
          )}

          {actionError && (
            <p
              className="mt-5 flex items-start gap-3 rounded-2xl border border-red-400/35 bg-red-500/10 p-4 text-sm text-red-200"
              role="alert"
            >
              <TriangleAlert size={17} className="mt-0.5 shrink-0" />
              {actionError}
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[color:var(--color-line-soft)] pt-6">
            <StatusPill status={order.status} />
            {next.length > 0 ? (
              <>
                <span className="text-sm text-[color:var(--color-muted)]">Move to:</span>
                {next.map((status) => (
                  <button
                    key={status}
                    type="button"
                    className={`btn ${status === 'CANCELLED' ? 'btn-danger' : 'btn-primary'}`}
                    disabled={busy !== null}
                    onClick={() => (status === 'CANCELLED' ? setConfirmCancel(true) : move(status))}
                  >
                    {busy === status ? 'Saving…' : STATUS_LABEL[status]}
                  </button>
                ))}
              </>
            ) : (
              <span className="text-sm text-[color:var(--color-muted)]">
                {order.status === 'DELIVERED' ? 'This order is complete.' : 'This order is closed.'}
              </span>
            )}
          </div>

          {confirmCancel && (
            <div className="mt-4 rounded-2xl border border-red-400/35 bg-red-500/10 p-4">
              <p className="text-sm text-red-100">
                Cancel this order? The units go back into stock and a paid order is marked refunded. This cannot be
                undone.
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  className="btn btn-danger"
                  disabled={busy !== null}
                  onClick={() => move('CANCELLED')}
                >
                  {busy === 'CANCELLED' ? 'Cancelling…' : 'Yes, cancel it'}
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => setConfirmCancel(false)}>
                  Keep it
                </button>
              </div>
            </div>
          )}
        </section>

        {/* ── customer, shipping, payment ── */}
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="card p-6 text-sm">
            <CardHeading title="Deliver to" />
            <p className="font-semibold">{address.fullName}</p>
            <p className="mt-1 text-[color:var(--color-muted)]">
              {address.street}
              {address.buildingNumber ? `, ${address.buildingNumber}` : ''}
              <br />
              {[address.city, address.state, address.postalCode].filter(Boolean).join(', ')}
              <br />
              {address.country}
            </p>
            <p className="mt-3 text-[color:var(--color-muted)]">{address.phone}</p>

            {order.user && (
              <>
                <h3 className="mb-1 mt-5 font-semibold">Account</h3>
                <p className="text-[color:var(--color-muted)]">
                  {order.user.fullName} · {order.user.email}
                </p>
              </>
            )}

            {order.notes && (
              <>
                <h3 className="mb-1 mt-5 font-semibold">Notes</h3>
                <p className="text-[color:var(--color-muted)]">{order.notes}</p>
              </>
            )}
          </section>

          <section className="card p-6 text-sm">
            <CardHeading title="Payment" />
            <dl className="space-y-2">
              <div className="flex justify-between">
                <dt className="text-[color:var(--color-muted)]">Method</dt>
                <dd>{order.paymentMethod === 'CASH_ON_DELIVERY' ? 'Cash on delivery' : 'Card (demo)'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[color:var(--color-muted)]">Status</dt>
                <dd className={order.paymentStatus === 'PAID' ? 'text-emerald-300' : ''}>
                  {order.paymentStatus.charAt(0) + order.paymentStatus.slice(1).toLowerCase()}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[color:var(--color-muted)]">Subtotal</dt>
                <dd className="numeral">{formatPrice(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[color:var(--color-muted)]">Shipping</dt>
                <dd className="numeral">
                  {Number(order.shippingCost) === 0 ? 'Free' : formatPrice(order.shippingCost)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-[color:var(--color-line-soft)] pt-3 text-base font-bold">
                <dt>Total</dt>
                <dd className="numeral text-[color:var(--color-gold-soft)]">{formatPrice(order.total)}</dd>
              </div>
            </dl>
          </section>
        </div>

        {/* ── items ── */}
        <section className="card p-6">
          <CardHeading title="Picking list" note="What goes in the box" />
          <ul className="divide-y divide-[color:var(--color-line-soft)]">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-center gap-4 py-3">
                <span className="numeral grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[color:var(--color-line)] text-sm text-[color:var(--color-gold-soft)]">
                  {item.quantity}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{item.productName}</span>
                  <span className="block text-xs text-[color:var(--color-muted)]">
                    {formatPrice(item.unitPrice)} each
                  </span>
                </span>
                <span className="numeral shrink-0 text-sm">{formatPrice(item.subtotal)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Shell>
  )
}
