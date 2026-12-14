const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
export const formatPrice = (n: number) => usd.format(n)

export const formatCount = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k` : String(n))

export const discountPercent = (price: number, original?: number) =>
  original && original > price ? Math.round((1 - price / original) * 100) : 0

export const formatDate = (ts: number) =>
  new Date(ts).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })

export const formatDateTime = (ts: number) =>
  new Date(ts).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })

/*
 * The order-tracking helpers that used to live here are gone. They drove a
 * fake lifecycle off `Date.now()` - an order "shipped" four minutes after it
 * was placed, whatever anyone did. Status is a server field now, and the
 * labels and step order live beside the API types in `lib/orders.ts`.
 */
