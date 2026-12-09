import type { Customer, Order, OrderStatus, Product } from '../types'

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
export const formatPrice = (n: number) => usd.format(n)

export const formatCount = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k` : String(n))

export const discountPercent = (price: number, original?: number) =>
  original && original > price ? Math.round((1 - price / original) * 100) : 0

export const generateOrderId = () => {
  const n = Math.floor(1000 + Math.random() * 9000)
  return `KW-${new Date().getFullYear()}-${n}`
}

export const formatDate = (ts: number) =>
  new Date(ts).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })

export const formatDateTime = (ts: number) =>
  new Date(ts).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })

export const STATUS_STEPS: { key: OrderStatus; label: string }[] = [
  { key: 'placed', label: 'Placed' },
  { key: 'processing', label: 'Processing' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'delivered', label: 'Delivered' },
]

/** Demo tracking: status advances automatically with elapsed time since the order was placed. */
const STEP_DELAYS_MS = [0, 15_000, 90_000, 240_000]

export const getOrderStepIndex = (order: Order, now: number = Date.now()) => {
  const elapsed = Math.max(0, now - order.placedAt)
  let idx = 0
  STEP_DELAYS_MS.forEach((d, i) => { if (elapsed >= d) idx = i })
  return idx
}

export const getOrderStatus = (order: Order, now?: number): OrderStatus => STATUS_STEPS[getOrderStepIndex(order, now)].key

export const stepTimestamp = (order: Order, index: number) => order.placedAt + STEP_DELAYS_MS[index]


/** Builds a demo order from resolved cart lines. Kept outside components so rendering stays pure. */
export const buildOrder = (customer: Customer, lines: { product: Product; quantity: number }[]): Order => {
  const subtotal = lines.reduce((n, l) => n + l.product.price * l.quantity, 0)
  return {
    id: generateOrderId(),
    placedAt: Date.now(),
    customer: { ...customer },
    items: lines.map(({ product, quantity }) => ({ productId: product.id, name: product.name, price: product.price, quantity, kind: product.kind, accent: product.accent })),
    subtotal,
    shipping: 0,
    total: subtotal,
  }
}
