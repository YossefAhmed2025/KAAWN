/**
 * Orders, as the API actually models them.
 *
 * Until now the storefront invented its own order record in `localStorage`
 * and advanced its status on a timer, which meant an order existed only in the
 * browser that placed it and nobody could ever receive one. These are the real
 * records: created by the server from the server-side cart, priced by the
 * server, and moved through their lifecycle by an admin.
 *
 * Money arrives as a string. Postgres `Decimal(12,2)` does not fit in a double
 * without rounding surprises, so the API serialises it as a decimal string and
 * the UI parses it at the point of display rather than pretending it is a
 * number all the way through.
 */

import { del, get, getPage, patch, post, type Pagination } from './api'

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
  /** Null once a product has been deleted; the snapshot below still stands. */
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
  /** Admin reads only: who placed it. */
  user?: { id: string; fullName: string; email: string; phone: string | null }
}

export interface CreateOrderInput {
  shippingAddress: ShippingAddress
  paymentMethod?: PaymentMethod
  notes?: string | null
}

/* ───────────────────────── display helpers ───────────────────────── */

/**
 * The lifecycle, in order, as a tracker draws it.
 *
 * CANCELLED is deliberately absent: it is not a later stage of the same
 * journey, it is the journey stopping, and a tracker that shows it as step
 * five reads as progress.
 */
export const ORDER_STEPS: { key: OrderStatus; label: string }[] = [
  { key: 'PENDING', label: 'Placed' },
  { key: 'CONFIRMED', label: 'Confirmed' },
  { key: 'PROCESSING', label: 'Processing' },
  { key: 'SHIPPED', label: 'Shipped' },
  { key: 'DELIVERED', label: 'Delivered' },
]

export const orderStepIndex = (status: OrderStatus) =>
  Math.max(0, ORDER_STEPS.findIndex((step) => step.key === status))

export const STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  PROCESSING: 'Processing',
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

export const money = (value: string | number) => Number(value) || 0

/**
 * Shipping, mirrored from the API's defaults (SHIPPING_FLAT_RATE and
 * FREE_SHIPPING_THRESHOLD).
 *
 * The server is the only thing that actually prices an order, and it recomputes
 * this from the cart it owns. The copy exists so the cart and checkout can
 * quote a total that the confirmation page will not immediately contradict - if
 * the deployment changes those two values, change them here too.
 */
export const SHIPPING_FLAT_RATE = 50
export const FREE_SHIPPING_THRESHOLD = 5000

export const shippingFor = (subtotal: number) =>
  FREE_SHIPPING_THRESHOLD > 0 && subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FLAT_RATE

export const itemCount = (order: Order) => order.items.reduce((n, i) => n + i.quantity, 0)

/* ───────────────────────── customer ───────────────────────── */

export const listMyOrders = (limit = 20) =>
  getPage<Order>(`/orders/my-orders?limit=${limit}`)

export const getMyOrder = (id: string) => get<Order>(`/orders/${id}`)

export const createOrder = (input: CreateOrderInput) => post<Order>('/orders', input)

/* ───────────────────────── cart (server-side) ───────────────────────── */

export const clearServerCart = () => del<unknown>('/cart')

export const addToServerCart = (productId: string, quantity: number) =>
  post<unknown>('/cart/items', { productId, quantity })

/**
 * Replaces the server cart with what the browser is holding.
 *
 * The API builds an order from the cart rows it owns, never from a body the
 * client sends - that is what stops a crafted request from buying a 2.7M pod
 * for a pound. So the local cart has to be pushed up first, and pushed as a
 * replacement: adding to a cart that already had rows in it from an abandoned
 * session would quietly order things the customer never put in this basket.
 */
export async function syncCart(lines: { productId: string; quantity: number }[]) {
  await clearServerCart()
  for (const line of lines) {
    await addToServerCart(line.productId, line.quantity)
  }
}

/* ───────────────────────── admin ───────────────────────── */

export interface AdminOrderQuery {
  page?: number
  limit?: number
  status?: OrderStatus
  search?: string
  sort?: 'newest' | 'oldest' | 'total_asc' | 'total_desc'
}

export function listAllOrders(query: AdminOrderQuery = {}) {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== '') params.set(key, String(value))
  }
  const qs = params.toString()
  return getPage<Order>(`/admin/orders${qs ? `?${qs}` : ''}`)
}

export const getAdminOrder = (id: string) => get<Order>(`/admin/orders/${id}`)

export const setOrderStatus = (id: string, status: OrderStatus) =>
  patch<Order>(`/admin/orders/${id}/status`, { status })

export interface DashboardStats {
  totals: {
    users: number
    admins: number
    customers: number
    products: number
    activeProducts: number
    outOfStockProducts: number
    categories: number
    orders: number
    pendingOrders: number
  }
  revenue: {
    total: string
    pipeline: string
    paidOrders: number
    averageOrderValue: string
  }
  recentOrders: {
    id: string
    orderNumber: string
    total: string
    status: OrderStatus
    paymentStatus: PaymentStatus
    paymentMethod: PaymentMethod
    createdAt: string
    itemCount: number
    user: { id: string; fullName: string; email: string }
  }[]
  bestSellingProducts: {
    productId: string | null
    name: string
    slug: string | null
    mainImage: string | null
    price: string | null
    stock: number | null
    unitsSold: number
    revenue: string
  }[]
  statusBreakdown: { status: OrderStatus; count: number; value: string }[]
}

export const getDashboardStats = () => get<DashboardStats>('/admin/dashboard/stats')

export type { Pagination }
