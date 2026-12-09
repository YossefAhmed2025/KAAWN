import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * Cart and compare state.
 *
 * Persisted to localStorage so a reload does not empty the basket. Totals are
 * derived here rather than stored, so a line item and the total can never
 * disagree - and the server recalculates everything at checkout regardless.
 *
 * `deposit` supports the brief's requirement that robots and EVs can be
 * reserved with a refundable deposit instead of paid in full.
 */

export interface CartLine {
  productId: string;
  name: string;
  department: string;
  unitPrice: number;
  quantity: number;
  image?: string | null;
  /** Variant key, when the product has one. */
  variant?: string | null;
  /** Chosen add-ons, priced individually. */
  addOns?: { id: string; name: string; price: number }[];
  /** When set, this line is reserved with a deposit rather than paid in full. */
  depositAmount?: number | null;
}

interface CartState {
  lines: CartLine[];
  compare: string[];
  addLine: (line: CartLine) => void;
  removeLine: (productId: string, variant?: string | null) => void;
  setQuantity: (productId: string, quantity: number, variant?: string | null) => void;
  clear: () => void;
  toggleCompare: (productId: string) => void;
  clearCompare: () => void;
}

const COMPARE_LIMIT = 3;

/** A cart line is identified by product plus variant, not product alone. */
function sameLine(line: CartLine, productId: string, variant?: string | null) {
  return line.productId === productId && (line.variant ?? null) === (variant ?? null);
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      compare: [],

      addLine: (line) =>
        set((state) => {
          const existing = state.lines.find((l) => sameLine(l, line.productId, line.variant));
          if (!existing) return { lines: [...state.lines, line] };

          return {
            lines: state.lines.map((l) =>
              sameLine(l, line.productId, line.variant)
                ? { ...l, quantity: l.quantity + line.quantity }
                : l,
            ),
          };
        }),

      removeLine: (productId, variant) =>
        set((state) => ({
          lines: state.lines.filter((l) => !sameLine(l, productId, variant)),
        })),

      setQuantity: (productId, quantity, variant) =>
        set((state) => ({
          lines:
            quantity <= 0
              ? state.lines.filter((l) => !sameLine(l, productId, variant))
              : state.lines.map((l) =>
                  sameLine(l, productId, variant) ? { ...l, quantity } : l,
                ),
        })),

      clear: () => set({ lines: [] }),

      toggleCompare: (productId) =>
        set((state) => {
          if (state.compare.includes(productId)) {
            return { compare: state.compare.filter((id) => id !== productId) };
          }
          // Silently drop the oldest rather than refusing - the brief caps
          // comparison at three products.
          const next = [...state.compare, productId];
          return { compare: next.slice(-COMPARE_LIMIT) };
        }),

      clearCompare: () => set({ compare: [] }),
    }),
    { name: 'kawn-cart', version: 1 },
  ),
);

/* ------------------------------------------------------------ selectors */

export function lineTotal(line: CartLine): number {
  const addOns = (line.addOns ?? []).reduce((sum, a) => sum + a.price, 0);
  return (line.unitPrice + addOns) * line.quantity;
}

/** What is payable now: the deposit where one applies, the full price otherwise. */
export function linePayableNow(line: CartLine): number {
  if (line.depositAmount != null) return line.depositAmount * line.quantity;
  return lineTotal(line);
}

export const selectItemCount = (s: CartState) =>
  s.lines.reduce((sum, l) => sum + l.quantity, 0);

export const selectSubtotal = (s: CartState) =>
  s.lines.reduce((sum, l) => sum + lineTotal(l), 0);

export const selectPayableNow = (s: CartState) =>
  s.lines.reduce((sum, l) => sum + linePayableNow(l), 0);
