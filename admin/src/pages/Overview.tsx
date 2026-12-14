import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { BarChart3, Package, PieChart } from 'lucide-react'
import Shell from '../components/Shell'
import { BarList, CardHeading, Donut, Empty, Failed, Loading, StatusPill, Tile, statusColor } from '../components/pieces'
import { useAsync, usePoll } from '../hooks/useAsync'
import {
  ALL_STATUSES,
  IN_FULFILMENT,
  formatDateTime,
  formatPrice,
  itemCount,
  loadRecentOrders,
  money,
  withinPeriod,
  type Order,
  type PeriodKey,
} from '../lib/orders'

/**
 * The overview.
 *
 * Every figure on this page is derived from one list of orders rather than
 * from the API's aggregate endpoint. That endpoint only knows all-time totals,
 * and a period selector that silently did not apply to half the page would be
 * worse than no selector. One source means the tiles, the ranking and the ring
 * can never disagree with each other or with the list underneath them.
 */
export default function Overview() {
  const [period, setPeriod] = useState<PeriodKey>('all')
  const { data, loading, error, reload } = useAsync(() => loadRecentOrders(), [])
  usePoll(reload)

  const all = useMemo(() => data?.orders ?? [], [data])
  const orders = useMemo(() => all.filter((o) => withinPeriod(o, period)), [all, period])

  const figures = useMemo(() => {
    const live = orders.filter((o) => o.status !== 'CANCELLED')
    const revenue = orders
      .filter((o) => o.paymentStatus === 'PAID' && o.status !== 'CANCELLED')
      .reduce((n, o) => n + money(o.total), 0)
    const pipeline = live.reduce((n, o) => n + money(o.total), 0)
    const units = live.reduce((n, o) => n + itemCount(o), 0)

    return {
      revenue,
      pipeline,
      units,
      awaiting: orders.filter((o) => o.status === 'PENDING').length,
      inFulfilment: orders.filter((o) => IN_FULFILMENT.includes(o.status)).length,
      shipped: orders.filter((o) => o.status === 'SHIPPED').length,
      delivered: orders.filter((o) => o.status === 'DELIVERED').length,
      average: live.length > 0 ? pipeline / live.length : 0,
    }
  }, [orders])

  const byStatus = useMemo(
    () =>
      ALL_STATUSES.map((status) => ({
        key: status,
        value: orders.filter((o) => o.status === status).length,
        color: statusColor[status],
      })).filter((entry) => entry.value > 0),
    [orders],
  )

  const topProducts = useMemo(() => {
    const tally = new Map<string, { label: string; units: number; revenue: number }>()

    for (const order of orders) {
      if (order.status === 'CANCELLED') continue
      for (const item of order.items) {
        const key = item.productId ?? item.productName
        const entry = tally.get(key) ?? { label: item.productName, units: 0, revenue: 0 }
        entry.units += item.quantity
        entry.revenue += money(item.subtotal)
        tally.set(key, entry)
      }
    }

    return [...tally.entries()]
      .sort((a, b) => b[1].revenue - a[1].revenue)
      .slice(0, 5)
      .map(([key, entry]) => ({
        key,
        label: entry.label,
        value: entry.revenue,
        display: `${formatPrice(entry.revenue)} · ${entry.units}×`,
      }))
  }, [orders])

  const pendingCount = all.filter((o) => o.status === 'PENDING').length
  const latest = orders.slice(0, 5)

  return (
    <Shell
      trail={['KAWN', 'Fulfilment', 'Overview']}
      title="Overview"
      period={period}
      onPeriodChange={setPeriod}
      pendingCount={pendingCount}
    >
      {error ? <Failed message={error} onRetry={reload} />
        : loading && !data ? <Loading rows={2} height="h-64" />
        : (
          <div className="space-y-6">
            {/* ── hero panel: banner, headline figure, inlaid tiles ── */}
            <section className="panel overflow-hidden">
              <div className="hero-art relative">
                <span className="hero-mark" aria-hidden="true">KAWN</span>

                <div className="relative flex flex-wrap items-end justify-between gap-6 p-7 pb-10 lg:p-9">
                  {/* The floating figure card, lifted out of the banner. */}
                  <div className="card bg-[color:var(--color-rail)]/80 px-6 py-5 backdrop-blur">
                    <p className="label">Orders received</p>
                    <p className="numeral mt-1 text-4xl text-[color:var(--color-gold-soft)]">
                      {orders.length}
                    </p>
                    <p className="mt-1 text-xs text-[color:var(--color-faint)]">
                      {figures.units} unit(s)
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="label">KAWN Fulfilment</p>
                    <h2 className="display mt-1 text-3xl lg:text-4xl">Order desk</h2>
                    <p className="mt-2 text-sm text-[color:var(--color-muted)]">
                      <span className="text-[color:var(--color-gold-soft)]">{figures.awaiting}</span> awaiting action
                      {' · '}
                      <span className="text-[color:var(--color-gold-soft)]">{figures.inFulfilment}</span> being packed
                      {' · '}
                      <span className="text-[color:var(--color-gold-soft)]">{figures.shipped}</span> in transit
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 p-4 lg:grid-cols-5 lg:p-5">
                <Tile label="Revenue collected" value={formatPrice(figures.revenue)} hint="paid, not cancelled" tone="gold" />
                <Tile label="Pipeline" value={formatPrice(figures.pipeline)} hint="incl. unpaid" />
                <Tile label="Average order" value={formatPrice(figures.average)} hint="per live order" />
                <Tile label="To dispatch" value={String(figures.inFulfilment)} hint="confirmed + packing" />
                <Tile label="Delivered" value={String(figures.delivered)} hint="completed" />
              </div>
            </section>

            {!data?.complete && (
              <p className="text-xs text-[color:var(--color-faint)]">
                Showing the most recent {all.length} of {data?.total} orders. Older orders are excluded from
                these figures.
              </p>
            )}

            {/* ── the two analysis cards ── */}
            <div className="grid gap-6 xl:grid-cols-2">
              <section className="card p-6">
                <CardHeading
                  title="Top products"
                  note="By revenue, highest first"
                  icon={<BarChart3 size={17} />}
                />
                <BarList rows={topProducts} empty="No sales in this period." />
              </section>

              <section className="card p-6">
                <CardHeading
                  title="Orders by status"
                  note="Where everything currently sits"
                  icon={<PieChart size={17} />}
                />

                <div className="flex flex-wrap items-center gap-7">
                  <Donut
                    slices={byStatus}
                    total={orders.length}
                    caption={orders.length === 1 ? 'order' : 'orders'}
                  />

                  <ul className="min-w-[180px] flex-1 space-y-2.5">
                    {byStatus.length === 0 && (
                      <li className="text-sm text-[color:var(--color-faint)]">No orders in this period.</li>
                    )}
                    {byStatus.map((entry) => (
                      <li key={entry.key}>
                        <Link
                          to={`/orders?status=${entry.key}`}
                          className="flex items-center justify-between gap-3 rounded-xl px-2 py-1.5 transition hover:bg-white/5"
                        >
                          <span className="flex items-center gap-2.5">
                            <span className="h-2.5 w-2.5 rounded-full" style={{ background: entry.color }} />
                            <StatusPill status={entry.key} />
                          </span>
                          <span className="text-sm">
                            <span className="numeral">{entry.value}</span>
                            <span className="ml-2 text-xs text-[color:var(--color-faint)]">
                              {((entry.value / Math.max(1, orders.length)) * 100).toFixed(1)}%
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            </div>

            {/* ── latest arrivals ── */}
            <section>
              <div className="mb-3 flex items-center justify-between gap-3">
                <h2 className="display text-base">Latest arrivals</h2>
                <Link to="/orders" className="text-sm font-semibold text-[color:var(--color-gold)] hover:text-[color:var(--color-gold-soft)]">
                  All orders →
                </Link>
              </div>

              {latest.length === 0 ? (
                <Empty
                  icon={<Package size={26} />}
                  title="Nothing has come in yet"
                  text="Orders placed on the KAWN storefront appear here the moment checkout completes."
                />
              ) : (
                <ul className="space-y-3">
                  {latest.map((order: Order) => (
                    <li key={order.id}>
                      <Link to={`/orders/${order.id}`} className="card hoverable flex items-center gap-4 p-4">
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-semibold">#{order.orderNumber}</span>
                          <span className="block truncate text-xs text-[color:var(--color-muted)]">
                            {order.user?.fullName ?? order.shippingAddress.fullName} · {formatDateTime(order.createdAt)}
                          </span>
                        </span>
                        <span className="shrink-0 text-right">
                          <span className="numeral block text-sm">{formatPrice(order.total)}</span>
                          <StatusPill status={order.status} />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        )}
    </Shell>
  )
}
