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

import { del, get, getPage, patch, post } from './api'
/* ───────────────────────── display helpers ───────────────────────── */

/**
 * The lifecycle, in order, as a tracker draws it.
 *
 * CANCELLED is deliberately absent: it is not a later stage of the same
 * journey, it is the journey stopping, and a tracker that shows it as step
 * five reads as progress.
 */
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
    label: 'Processing',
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
export const orderStepIndex = (status) =>
  Math.max(
    0,
    ORDER_STEPS.findIndex((step) => step.key === status),
  )
export const STATUS_LABEL = {
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  PROCESSING: 'Processing',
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
export const money = (value) => Number(value) || 0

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
export const shippingFor = (subtotal) =>
  FREE_SHIPPING_THRESHOLD > 0 && subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FLAT_RATE
export const itemCount = (order) => order.items.reduce((n, i) => n + i.quantity, 0)

/* ───────────────────────── customer ───────────────────────── */

export const listMyOrders = (limit = 20) => getPage(`/orders/my-orders?limit=${limit}`)
export const getMyOrder = (id) => get(`/orders/${id}`)
export const createOrder = (input) => post('/orders', input)

/* ───────────────────────── cart (server-side) ───────────────────────── */

export const clearServerCart = () => del('/cart')
export const addToServerCart = (productId, quantity) =>
  post('/cart/items', {
    productId,
    quantity,
  })

/**
 * Replaces the server cart with what the browser is holding.
 *
 * The API builds an order from the cart rows it owns, never from a body the
 * client sends - that is what stops a crafted request from buying a 2.7M pod
 * for a pound. So the local cart has to be pushed up first, and pushed as a
 * replacement: adding to a cart that already had rows in it from an abandoned
 * session would quietly order things the customer never put in this basket.
 */
export async function syncCart(lines) {
  await clearServerCart()
  for (const line of lines) {
    await addToServerCart(line.productId, line.quantity)
  }
}

/* ───────────────────────── admin ───────────────────────── */

export function listAllOrders(query = {}) {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== '') params.set(key, String(value))
  }
  const qs = params.toString()
  return getPage(`/admin/orders${qs ? `?${qs}` : ''}`)
}
export const getAdminOrder = (id) => get(`/admin/orders/${id}`)
export const setOrderStatus = (id, status) =>
  patch(`/admin/orders/${id}/status`, {
    status,
  })
export const getDashboardStats = () => get('/admin/dashboard/stats')
