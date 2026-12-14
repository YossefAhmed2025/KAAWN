import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CartLine, Customer } from '../types'
import { getProductById } from '../data/products'

/* ───────── Cart ───────── */
interface CartState {
  lines: CartLine[]
  add: (productId: string, quantity?: number) => void
  setQuantity: (productId: string, quantity: number) => void
  remove: (productId: string) => void
  clear: () => void
}

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      add: (productId, quantity = 1) =>
        set((s) => {
          const existing = s.lines.find((l) => l.productId === productId)
          if (existing) {
            return { lines: s.lines.map((l) => (l.productId === productId ? { ...l, quantity: Math.min(10, l.quantity + quantity) } : l)) }
          }
          return { lines: [...s.lines, { productId, quantity: Math.min(10, quantity) }] }
        }),
      setQuantity: (productId, quantity) =>
        set((s) => ({
          lines: quantity <= 0
            ? s.lines.filter((l) => l.productId !== productId)
            : s.lines.map((l) => (l.productId === productId ? { ...l, quantity: Math.min(10, quantity) } : l)),
        })),
      remove: (productId) => set((s) => ({ lines: s.lines.filter((l) => l.productId !== productId) })),
      clear: () => set({ lines: [] }),
    }),
    { name: 'kawn-cart' },
  ),
)

export const selectCartCount = (s: CartState) => s.lines.reduce((n, l) => n + l.quantity, 0)

/** Resolve cart lines to products, dropping any whose product no longer exists. */
export function resolveCart(lines: CartLine[]) {
  return lines.flatMap((l) => {
    const product = getProductById(l.productId)
    return product ? [{ product, quantity: l.quantity }] : []
  })
}
export const cartSubtotal = (lines: CartLine[]) => resolveCart(lines).reduce((n, l) => n + l.product.price * l.quantity, 0)

/* ───────── Favorites ───────── */
interface FavState {
  ids: string[]
  toggle: (id: string) => void
  clear: () => void
}
export const useFavorites = create<FavState>()(
  persist(
    (set) => ({
      ids: [],
      toggle: (id) => set((s) => ({ ids: s.ids.includes(id) ? s.ids.filter((x) => x !== id) : [...s.ids, id] })),
      clear: () => set({ ids: [] }),
    }),
    { name: 'kawn-favorites' },
  ),
)

/*
 * Orders used to live here too, in a `kawn-orders` localStorage bucket with a
 * status that advanced on a timer. They are server records now - see
 * `lib/orders.ts` - because an order that exists only in the browser that
 * placed it cannot be received, fulfilled or cancelled by anyone.
 *
 * The old bucket is cleared on `resetDemoData` so a returning visitor is not
 * left carrying a dead copy of it.
 */

/* ───────── Profile (delivery details, this browser) ───────── */
const emptyCustomer: Customer = { fullName: '', email: '', phone: '', address: '', city: '', country: '', postalCode: '' }
interface ProfileState {
  customer: Customer
  update: (patch: Partial<Customer>) => void
  clear: () => void
}
export const useProfile = create<ProfileState>()(
  persist(
    (set) => ({
      customer: emptyCustomer,
      update: (patch) => set((s) => ({ customer: { ...s.customer, ...patch } })),
      clear: () => set({ customer: emptyCustomer }),
    }),
    { name: 'kawn-profile' },
  ),
)

/* ───────── Toasts ───────── */
export interface Toast { id: number; message: string; tone: 'success' | 'info' }
interface ToastState {
  toasts: Toast[]
  push: (message: string, tone?: Toast['tone']) => void
  dismiss: (id: number) => void
}
let toastId = 0
export const useToasts = create<ToastState>((set) => ({
  toasts: [],
  push: (message, tone = 'success') => {
    const id = ++toastId
    set((s) => ({ toasts: [...s.toasts.slice(-2), { id, message, tone }] }))
    window.setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 3200)
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}))

/** Wipes the data this browser holds. Account and orders live on the server. */
export function resetDemoData() {
  useCart.getState().clear()
  useFavorites.getState().clear()
  useProfile.getState().clear()
  // Left behind by the version that kept orders locally.
  try { localStorage.removeItem('kawn-orders') } catch { /* private mode */ }
}

/* ───────── Theme (dark / light) ───────── */
export type ThemeMode = 'dark' | 'light'

function applyTheme(theme: ThemeMode) {
  if (typeof document === 'undefined') return
  document.documentElement.dataset.theme = theme
  document.documentElement.style.colorScheme = theme
}

interface ThemeState {
  theme: ThemeMode
  setTheme: (theme: ThemeMode) => void
  toggle: () => void
}

export const useTheme = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme: 'dark',
      setTheme: (theme) => {
        applyTheme(theme)
        set({ theme })
      },
      toggle: () => {
        const next: ThemeMode = get().theme === 'dark' ? 'light' : 'dark'
        applyTheme(next)
        set({ theme: next })
      },
    }),
    {
      name: 'kawn-theme',
      onRehydrateStorage: () => (state) => {
        applyTheme(state?.theme ?? 'dark')
      },
    },
  ),
)

if (typeof document !== 'undefined') {
  applyTheme(useTheme.getState().theme)
}
