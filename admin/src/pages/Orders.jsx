import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Package, RefreshCw, Search } from 'lucide-react'
import Shell from '../components/Shell'
import OrderRow from '../components/OrderRow'
import { Empty, Failed, Loading } from '../components/pieces'
import { useAsync, usePoll } from '../hooks/useAsync'
import { ALL_STATUSES, STATUS_LABEL, listOrders } from '../lib/orders'

/**
 * Every order, filterable.
 *
 * Filters live in the query string rather than in component state so a view
 * can be linked to - the overview's status ring and the bell both point here
 * with a status already applied, and a staff member can bookmark "everything
 * pending".
 */
export default function Orders() {
  const [params, setParams] = useSearchParams()
  const status = params.get('status') ?? 'ALL'
  const search = params.get('search') ?? ''
  const page = Number(params.get('page') ?? '1') || 1
  const [query, setQuery] = useState(search)
  const { data, loading, error, reload } = useAsync(
    () =>
      listOrders({
        page,
        limit: 20,
        status: status === 'ALL' ? undefined : status,
        search: search || undefined,
      }),
    [status, search, page],
  )
  usePoll(reload)

  /** Writes a filter and resets the page - page 4 of a new filter is nothing. */
  const setFilter = (patch) => {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(patch)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    if (!('page' in patch)) next.delete('page')
    setParams(next, {
      replace: true,
    })
  }
  const orders = data?.items ?? []
  const pagination = data?.pagination
  const filtered = search !== '' || status !== 'ALL'
  return (
    <Shell trail={['KAWN', 'Fulfilment', 'Orders']} title="Orders">
      <div className="space-y-6">
        <section className="card p-4">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <form
              role="search"
              onSubmit={(e) => {
                e.preventDefault()
                setFilter({
                  search: query.trim(),
                })
              }}
              className="flex min-w-[240px] flex-1 gap-2"
            >
              <div className="relative flex-1">
                <Search
                  size={15}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[color:var(--color-faint)]"
                />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Order number, customer name or email"
                  aria-label="Search orders"
                  className="field pl-11"
                />
              </div>
              <button type="submit" className="btn btn-ghost">
                Search
              </button>
            </form>

            <button type="button" className="btn btn-ghost" onClick={reload}>
              <RefreshCw size={14} /> Refresh
            </button>
          </div>

          <ul className="flex flex-wrap gap-2">
            {['ALL', ...ALL_STATUSES].map((entry) => {
              const active = status === entry
              return (
                <li key={entry}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      setFilter({
                        status: entry === 'ALL' ? '' : entry,
                      })
                    }
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${active ? 'border-transparent bg-[color:var(--color-gold)] text-[#092d36]' : 'border-[color:var(--color-line)] text-[color:var(--color-muted)] hover:text-[color:var(--color-ink)]'}`}
                  >
                    {entry === 'ALL' ? 'All' : STATUS_LABEL[entry]}
                  </button>
                </li>
              )
            })}
          </ul>
        </section>

        {pagination && (
          <p className="text-xs text-[color:var(--color-faint)]">
            {pagination.total} order(s){filtered ? ' matching this filter' : ' in total'}
          </p>
        )}

        {error ? (
          <Failed message={error} onRetry={reload} />
        ) : loading && !data ? (
          <Loading rows={5} />
        ) : orders.length === 0 ? (
          <Empty
            icon={<Package size={26} />}
            title={filtered ? 'Nothing matches that filter' : 'No orders yet'}
            text={
              filtered
                ? 'Try a different status, or clear the search.'
                : 'Orders placed on the KAWN storefront appear here the moment checkout completes.'
            }
            action={
              filtered ? (
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => {
                    setQuery('')
                    setParams(new URLSearchParams(), {
                      replace: true,
                    })
                  }}
                >
                  Clear filters
                </button>
              ) : undefined
            }
          />
        ) : (
          <>
            <ul className="space-y-3">
              {orders.map((order) => (
                <li key={order.id}>
                  <OrderRow order={order} />
                </li>
              ))}
            </ul>

            {pagination && pagination.totalPages > 1 && (
              <nav className="flex items-center justify-between gap-3" aria-label="Pagination">
                <button
                  type="button"
                  className="btn btn-ghost"
                  disabled={!pagination.hasPrevPage}
                  onClick={() =>
                    setFilter({
                      page: String(page - 1),
                    })
                  }
                >
                  Previous
                </button>
                <p className="text-sm text-[color:var(--color-muted)]">
                  Page {pagination.page} of {pagination.totalPages}
                </p>
                <button
                  type="button"
                  className="btn btn-ghost"
                  disabled={!pagination.hasNextPage}
                  onClick={() =>
                    setFilter({
                      page: String(page + 1),
                    })
                  }
                >
                  Next
                </button>
              </nav>
            )}
          </>
        )}
      </div>
    </Shell>
  )
}
