/**
 * Orders, as the API models them.
 *
 * Money is a decimal string on the wire: Postgres `Decimal(12,2)` does not
 * survive a round trip through a JavaScript double intact, so it is parsed at
 * the point of display and never earlier.
 */

import { get, getPage, patch } from './api'

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PROCESSING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED'

export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED'
export type PaymentMethod = 'CASH_ON_DELIVERY' | 'MOCK_PAYMENT'

export interface ShippingAddress {
  fullName: string
  phone: string
  country: string
  city: string
  state?: string | null
  street: string
  buildingNumber?: string | null
  postalCode?: string | null
}

export interface OrderItem {
  id: string
  productId: string | null
  productName: string
  productImage: string
  unitPrice: string
  quantity: number
  subtotal: string
}

export interface Order {
  id: string
  orderNumber: string
  subtotal: string
  shippingCost: string
  total: string
  status: OrderStatus
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  shippingAddress: ShippingAddress
  notes: string | null
  createdAt: string
  updatedAt: string
  items: OrderItem[]
  user?: { id: string; fullName: string; email: string; phone: string | null }
}

/* ───────────────────────── vocabulary ───────────────────────── */

export const ORDER_STEPS: { key: OrderStatus; label: string }[] = [
  { key: 'PENDING', label: 'Placed' },
  { key: 'CONFIRMED', label: 'Confirmed' },
  { key: 'PROCESSING', label: 'Packing' },
  { key: 'SHIPPED', label: 'Shipped' },
  { key: 'DELIVERED', label: 'Delivered' },
]

export const STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  PROCESSING: 'Packing',
  SHIPPED: 'Shipped',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
}

/** Mirrors ALLOWED_TRANSITIONS in the API, so the UI only offers moves that exist. */
export const NEXT_STATUSES: Record<OrderStatus, OrderStatus[]> = {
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
export const IN_FULFILMENT: OrderStatus[] = ['CONFIRMED', 'PROCESSING']

export const ALL_STATUSES = Object.keys(NEXT_STATUSES) as OrderStatus[]

export const orderStepIndex = (status: OrderStatus) =>
  Math.max(0, ORDER_STEPS.findIndex((step) => step.key === status))

export const money = (value: string | number) => Number(value) || 0

export const itemCount = (order: Order) => order.items.reduce((n, i) => n + i.quantity, 0)

const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})
export const formatPrice = (value: string | number) => usd.format(money(value))

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })

export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })

/* ───────────────────────── reads and writes ───────────────────────── */

export interface OrderQuery {
  page?: number
  limit?: number
  status?: OrderStatus
  search?: string
  sort?: 'newest' | 'oldest' | 'total_asc' | 'total_desc'
}

export function listOrders(query: OrderQuery = {}) {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== '') params.set(key, String(value))
  }
  const qs = params.toString()
  return getPage<Order>(`/admin/orders${qs ? `?${qs}` : ''}`)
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
  const first = await listOrders({ page: 1, limit: 100 })
  const orders = [...first.items]

  for (let page = 2; page <= maxPages && page <= first.pagination.totalPages; page += 1) {
    const next = await listOrders({ page, limit: 100 })
    orders.push(...next.items)
  }

  return { orders, total: first.pagination.total, complete: orders.length >= first.pagination.total }
}

export const getOrder = (id: string) => get<Order>(`/admin/orders/${id}`)

export const setOrderStatus = (id: string, status: OrderStatus) =>
  patch<Order>(`/admin/orders/${id}/status`, { status })

/* ───────────────────────── periods ───────────────────────── */

export type PeriodKey = 'all' | '30d' | '7d' | '24h'

export const PERIODS: { key: PeriodKey; label: string; days: number | null }[] = [
  { key: 'all', label: 'All time', days: null },
  { key: '30d', label: 'Last 30 days', days: 30 },
  { key: '7d', label: 'Last 7 days', days: 7 },
  { key: '24h', label: 'Last 24 hours', days: 1 },
]

export function withinPeriod(order: Order, period: PeriodKey) {
  const entry = PERIODS.find((p) => p.key === period)
  if (!entry?.days) return true
  const cutoff = Date.now() - entry.days * 24 * 60 * 60 * 1000
  return new Date(order.createdAt).getTime() >= cutoff
}
