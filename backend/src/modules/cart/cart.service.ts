import type { Prisma as PrismaTypes } from '@prisma/client';
import { prisma, Prisma } from '../../config/database.js';
import { ApiError } from '../../shared/utils/ApiError.js';
import { toMoney } from '../../shared/utils/helpers.js';
import type { AddCartItemInput } from './cart.validator.js';

const cartItemSelect = {
  id: true,
  quantity: true,
  createdAt: true,
  updatedAt: true,
  product: {
    select: {
      id: true,
      name: true,
      slug: true,
      price: true,
      compareAtPrice: true,
      stock: true,
      mainImage: true,
      model3DUrl: true,
      model3DFormat: true,
      isActive: true,
      category: { select: { id: true, name: true, slug: true } },
    },
  },
} satisfies PrismaTypes.CartItemSelect;

export type CartItemRow = PrismaTypes.CartItemGetPayload<{ select: typeof cartItemSelect }>;

/** A cart line with the two values the client should never compute itself. */
export type CartLine = CartItemRow & {
  unitPrice: PrismaTypes.Decimal;
  lineTotal: PrismaTypes.Decimal;
};

/** Why a line cannot be checked out. Reported, not thrown. */
export type CartIssueCode =
  | 'PRODUCT_UNAVAILABLE'
  | 'OUT_OF_STOCK'
  | 'INSUFFICIENT_STOCK';

export interface CartIssue {
  cartItemId: string;
  productId: string;
  code: CartIssueCode;
  message: string;
  available?: number;
}

export interface CartSummary {
  itemCount: number;
  totalQuantity: number;
  subtotal: PrismaTypes.Decimal;
}

export interface Cart {
  items: CartLine[];
  summary: CartSummary;
  issues: CartIssue[];
  isCheckoutReady: boolean;
}

/**
 * Computes cart totals from the CURRENT product prices in the database.
 * The client never supplies prices, so a tampered request cannot change a total.
 */
export function summarizeCart(items: CartItemRow[]): Cart {
  let subtotal = new Prisma.Decimal(0);
  let totalQuantity = 0;
  const issues: CartIssue[] = [];

  const lines: CartLine[] = items.map((item) => {
    const unitPrice = item.product.price;
    const lineTotal = toMoney(unitPrice.mul(item.quantity));
    const available = item.product.stock;

    // Flagged, not thrown: a user may well be browsing a cart that went stale.
    if (!item.product.isActive) {
      issues.push({
        cartItemId: item.id,
        productId: item.product.id,
        code: 'PRODUCT_UNAVAILABLE',
        message: `"${item.product.name}" is no longer available.`,
      });
    } else if (available <= 0) {
      issues.push({
        cartItemId: item.id,
        productId: item.product.id,
        code: 'OUT_OF_STOCK',
        message: `"${item.product.name}" is out of stock.`,
      });
    } else if (item.quantity > available) {
      issues.push({
        cartItemId: item.id,
        productId: item.product.id,
        code: 'INSUFFICIENT_STOCK',
        message: `Only ${available} unit(s) of "${item.product.name}" are left.`,
        available,
      });
    }

    subtotal = subtotal.add(lineTotal);
    totalQuantity += item.quantity;

    return { ...item, unitPrice, lineTotal };
  });

  return {
    items: lines,
    summary: {
      itemCount: lines.length,
      totalQuantity,
      subtotal: toMoney(subtotal),
    },
    issues,
    isCheckoutReady: lines.length > 0 && issues.length === 0,
  };
}

/** Returns the user's cart with server-computed totals. */
export async function getCart(userId: string): Promise<Cart> {
  const items = await prisma.cartItem.findMany({
    where: { userId },
    select: cartItemSelect,
    orderBy: { createdAt: 'asc' },
  });

  return summarizeCart(items);
}

/**
 * Adds a product to the cart.
 *
 * A duplicate (user, product) pair is impossible thanks to the unique index, so
 * an existing row has its quantity increased instead. The combined quantity is
 * checked against stock before writing.
 */
export async function addItem(
  userId: string,
  { productId, quantity }: AddCartItemInput,
): Promise<Cart> {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: {
      id: true,
      name: true,
      stock: true,
      isActive: true,
      category: { select: { isActive: true } },
    },
  });

  if (!product || !product.isActive || !product.category?.isActive) {
    throw ApiError.notFound('This product is not available.');
  }

  const existing = await prisma.cartItem.findUnique({
    where: { userId_productId: { userId, productId } },
    select: { id: true, quantity: true },
  });

  const desiredQuantity = (existing?.quantity ?? 0) + quantity;

  if (product.stock <= 0) {
    throw ApiError.conflict(`"${product.name}" is out of stock.`);
  }
  if (desiredQuantity > product.stock) {
    throw ApiError.conflict(
      `Only ${product.stock} unit(s) of "${product.name}" are available` +
        (existing ? ` and you already have ${existing.quantity} in your cart.` : '.'),
      [{ field: 'quantity', message: `Maximum available: ${product.stock}` }],
    );
  }

  // upsert keeps add-to-cart idempotent under concurrent requests.
  await prisma.cartItem.upsert({
    where: { userId_productId: { userId, productId } },
    create: { userId, productId, quantity },
    update: { quantity: desiredQuantity },
  });

  return getCart(userId);
}

/** Sets an exact quantity for one cart line. */
export async function updateItem(
  userId: string,
  cartItemId: string,
  quantity: number,
): Promise<Cart> {
  const item = await prisma.cartItem.findUnique({
    where: { id: cartItemId },
    select: {
      id: true,
      userId: true,
      product: { select: { id: true, name: true, stock: true, isActive: true } },
    },
  });

  if (!item) throw ApiError.notFound('Cart item not found.');
  // Scoped by owner so one user can never touch another user's cart.
  if (item.userId !== userId) throw ApiError.notFound('Cart item not found.');

  if (!item.product.isActive) {
    throw ApiError.conflict(`"${item.product.name}" is no longer available.`);
  }
  if (quantity > item.product.stock) {
    throw ApiError.conflict(
      `Only ${item.product.stock} unit(s) of "${item.product.name}" are available.`,
      [{ field: 'quantity', message: `Maximum available: ${item.product.stock}` }],
    );
  }

  await prisma.cartItem.update({ where: { id: cartItemId }, data: { quantity } });
  return getCart(userId);
}

/** Removes one cart line. */
export async function removeItem(userId: string, cartItemId: string): Promise<Cart> {
  const result = await prisma.cartItem.deleteMany({ where: { id: cartItemId, userId } });
  if (result.count === 0) throw ApiError.notFound('Cart item not found.');
  return getCart(userId);
}

/** Empties the cart. */
export async function clearCart(userId: string): Promise<{ removed: number }> {
  const result = await prisma.cartItem.deleteMany({ where: { userId } });
  return { removed: result.count };
}
