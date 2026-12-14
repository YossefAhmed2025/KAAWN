/**
 * Orders, as the API models them.
 *
 * Money is a decimal string on the wire: Postgres `Decimal(12,2)` does not
 * survive a round trip through a JavaScript double intact, so it is parsed at
 * the point of display and never earlier.
 */

import { get, getPage, patch } from './api'
/* ───────────────────────── vocabulary ───────────────────────── */

export const ORDER_STEPS = [
  {
    key: 'PENDING',
    label: 'Placed',
  },
  {
    key: 'CONFIRMED',
    label: 'Confirmed',
  },
  {
    key: 'PROCESSING',
    label: 'Packing',
  },
  {
    key: 'SHIPPED',
    label: 'Shipped',
  },
  {
    key: 'DELIVERED',
    label: 'Delivered',
  },
]
export const STATUS_LABEL = {
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  PROCESSING: 'Packing',
  SHIPPED: 'Shipped',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
}

/** Mirrors ALLOWED_TRANSITIONS in the API, so the UI only offers moves that exist. */
export const NEXT_STATUSES = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PROCESSING', 'CANCELLED'],
  PROCESSING: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED', 'CANCELLED'],
  DELIVERED: [],
  CANCELLED: [],
}

/**
 * The statuses that sit on the dispatch desk: accepted, not yet handed over.
 * This is the queue the Shipping view works through.
 */
export const IN_FULFILMENT = ['CONFIRMED', 'PROCESSING']
export const ALL_STATUSES = Object.keys(NEXT_STATUSES)
export const orderStepIndex = (status) =>
  Math.max(
    0,
    ORDER_STEPS.findIndex((step) => step.key === status),
  )
export const money = (value) => Number(value) || 0
export const itemCount = (order) => order.items.reduce((n, i) => n + i.quantity, 0)
const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})
export const formatPrice = (value) => usd.format(money(value))
export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
export const formatDateTime = (iso) =>
  new Date(iso).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })

/* ───────────────────────── reads and writes ───────────────────────── */

export function listOrders(query = {}) {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== '') params.set(key, String(value))
  }
  const qs = params.toString()
  return getPage(`/admin/orders${qs ? `?${qs}` : ''}`)
}

/**
 * Everything the overview needs, in as few requests as the API allows.
 *
 * The admin list endpoint caps a page at 100 and there is no aggregate
 * endpoint that understands a date range, so the figures on the overview are
 * computed here from the most recent `maxPages * 100` orders. At demo volume
 * that is every order there is; the page says so if it ever is not.
 */
export async function loadRecentOrders(maxPages = 3) {
  const first = await listOrders({
    page: 1,
    limit: 100,
  })
  const orders = [...first.items]
  for (let page = 2; page <= maxPages && page <= first.pagination.totalPages; page += 1) {
    const next = await listOrders({
      page,
      limit: 100,
    })
    orders.push(...next.items)
  }
  return {
    orders,
    total: first.pagination.total,
    complete: orders.length >= first.pagination.total,
  }
}
export const getOrder = (id) => get(`/admin/orders/${id}`)
export const setOrderStatus = (id, status) =>
  patch(`/admin/orders/${id}/status`, {
    status,
  })

/* ───────────────────────── periods ───────────────────────── */

export const PERIODS = [
  {
    key: 'all',
    label: 'All time',
    days: null,
  },
  {
    key: '30d',
    label: 'Last 30 days',
    days: 30,
  },
  {
    key: '7d',
    label: 'Last 7 days',
    days: 7,
  },
  {
    key: '24h',
    label: 'Last 24 hours',
    days: 1,
  },
]
export function withinPeriod(order, period) {
  const entry = PERIODS.find((p) => p.key === period)
  if (!entry?.days) return true
  const cutoff = Date.now() - entry.days * 24 * 60 * 60 * 1000
  return new Date(order.createdAt).getTime() >= cutoff
}
