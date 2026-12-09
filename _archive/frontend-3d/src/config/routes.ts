/**
 * Every path in KAWN, built in one place.
 *
 * Components link through these builders, so when a route moves it moves here
 * and nowhere else.
 */
export const routes = {
  home: '/',
  department: (slug: string) => `/d/${slug}`,
  product: (id: string) => `/product/${id}`,
  compare: '/compare',
  help: '/help-me-choose',
  cart: '/cart',
  checkout: '/checkout',
  order: (id: string) => `/orders/${id}`,
  orders: '/orders',
  admin: '/admin',
} as const;
