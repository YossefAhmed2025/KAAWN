import type { Prisma as PrismaTypes } from '@prisma/client';
import { prisma, Prisma } from '../../config/database.js';
import { env } from '../../config/env.js';
import { ApiError } from '../../shared/utils/ApiError.js';
import {
  generateOrderNumber,
  getPaginationParams,
  toMoney,
} from '../../shared/utils/helpers.js';
import type { FieldError } from '../../shared/types/index.js';
import type {
  CreateOrderInput,
  ListAllOrdersQuery,
  ListMyOrdersQuery,
  OrderSort,
  OrderStatus,
  UpdateOrderStatusInput,
} from './orders.validator.js';

const orderItemSelect = {
  id: true,
  productId: true,
  productName: true,
  productImage: true,
  unitPrice: true,
  quantity: true,
  subtotal: true,
} satisfies PrismaTypes.OrderItemSelect;

const orderSelect = {
  id: true,
  orderNumber: true,
  subtotal: true,
  shippingCost: true,
  total: true,
  status: true,
  paymentMethod: true,
  paymentStatus: true,
  shippingAddress: true,
  notes: true,
  createdAt: true,
  updatedAt: true,
  items: { select: orderItemSelect },
} satisfies PrismaTypes.OrderSelect;

const adminOrderSelect = {
  ...orderSelect,
  userId: true,
  user: { select: { id: true, fullName: true, email: true, phone: true } },
} satisfies PrismaTypes.OrderSelect;

export type Order = PrismaTypes.OrderGetPayload<{ select: typeof orderSelect }>;
export type AdminOrder = PrismaTypes.OrderGetPayload<{ select: typeof adminOrderSelect }>;

export interface ListOrdersResult<T> {
  orders: T[];
  total: number;
  page: number;
  limit: number;
}

/**
 * Status transitions the admin dashboard allows.
 * DELIVERED and CANCELLED are terminal.
 */
export const ALLOWED_TRANSITIONS = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PROCESSING', 'CANCELLED'],
  PROCESSING: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED', 'CANCELLED'],
  DELIVERED: [],
  CANCELLED: [],
} as const satisfies Record<OrderStatus, readonly OrderStatus[]>;

/** Flat-rate shipping, free above a configurable threshold. */
export function calculateShipping(subtotal: PrismaTypes.Decimal): PrismaTypes.Decimal {
  const threshold = new Prisma.Decimal(env.shipping.freeThreshold);
  if (threshold.gt(0) && subtotal.gte(threshold)) return toMoney(0);
  return toMoney(env.shipping.flatRate);
}

/** One snapshot line, built server-side from the product row. */
interface OrderLineInput {
  productId: string;
  productName: string;
  productImage: string;
  unitPrice: PrismaTypes.Decimal;
  quantity: number;
  subtotal: PrismaTypes.Decimal;
}

/**
 * Places an order from the authenticated user's cart.
 *
 * Everything below runs inside ONE interactive transaction:
 *   1. re-read the cart rows
 *   2. re-read each product and re-validate stock
 *   3. recompute every price server-side
 *   4. insert the order + snapshot line items
 *   5. decrement stock with a guarded conditional update
 *   6. clear the cart
 *
 * Any throw rolls the whole thing back, so a failure can never leave stock
 * decremented without an order, or an order without its items.
 */
export async function createOrder(
  userId: string,
  { shippingAddress, paymentMethod, notes }: CreateOrderInput,
): Promise<Order> {
  return prisma.$transaction(
    async (tx) => {
      const cartItems = await tx.cartItem.findMany({
        where: { userId },
        select: {
          id: true,
          quantity: true,
          product: {
            select: {
              id: true,
              name: true,
              price: true,
              stock: true,
              mainImage: true,
              isActive: true,
              category: { select: { isActive: true } },
            },
          },
        },
        orderBy: { createdAt: 'asc' },
      });

      if (cartItems.length === 0) {
        throw ApiError.badRequest('Your cart is empty.');
      }

      // --- validate availability and recompute money ------------------------
      const problems: FieldError[] = [];
      let subtotal = new Prisma.Decimal(0);
      const lineItems: OrderLineInput[] = [];

      for (const item of cartItems) {
        const { product } = item;

        if (!product.isActive || !product.category?.isActive) {
          problems.push({ field: product.name, message: 'No longer available' });
          continue;
        }
        if (product.stock < item.quantity) {
          problems.push({
            field: product.name,
            message:
              product.stock <= 0
                ? 'Out of stock'
                : `Only ${product.stock} unit(s) available, ${item.quantity} requested`,
          });
          continue;
        }

        // Price comes from the product row, never from the request body.
        const unitPrice = toMoney(product.price);
        const lineSubtotal = toMoney(unitPrice.mul(item.quantity));
        subtotal = subtotal.add(lineSubtotal);

        lineItems.push({
          productId: product.id,
          // Snapshot: preserved verbatim even if the product later changes.
          productName: product.name,
          productImage: product.mainImage,
          unitPrice,
          quantity: item.quantity,
          subtotal: lineSubtotal,
        });
      }

      if (problems.length > 0) {
        throw ApiError.conflict(
          'Some items in your cart are no longer available. Please review your cart.',
          problems,
        );
      }

      subtotal = toMoney(subtotal);
      const shippingCost = calculateShipping(subtotal);
      const total = toMoney(subtotal.add(shippingCost));

      // --- create the order -------------------------------------------------
      const order = await tx.order.create({
        data: {
          userId,
          orderNumber: generateOrderNumber(),
          subtotal,
          shippingCost,
          total,
          status: 'PENDING',
          paymentMethod,
          // Cash on delivery is collected later; the mock gateway "settles"
          // immediately so the frontend can exercise the paid path in dev.
          paymentStatus: paymentMethod === 'MOCK_PAYMENT' ? 'PAID' : 'PENDING',
          shippingAddress,
          notes: notes ?? null,
          items: { create: lineItems },
        },
        select: orderSelect,
      });

      // --- decrement stock safely ------------------------------------------
      for (const line of lineItems) {
        // The `stock: { gte: quantity }` guard makes this a compare-and-set:
        // if a concurrent order consumed the units after we read them, zero
        // rows match and we abort rather than overselling.
        // eslint-disable-next-line no-await-in-loop
        const updated = await tx.product.updateMany({
          where: { id: line.productId, stock: { gte: line.quantity } },
          data: { stock: { decrement: line.quantity } },
        });

        if (updated.count === 0) {
          throw ApiError.conflict(
            `"${line.productName}" sold out while your order was being placed. No charge was made.`,
          );
        }
      }

      // --- empty the cart ---------------------------------------------------
      await tx.cartItem.deleteMany({ where: { userId } });

      return order;
    },
    {
      // Serializable would be ideal, but the conditional stock update above
      // already prevents overselling, and ReadCommitted avoids spurious
      // serialization failures under normal storefront load.
      isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted,
      timeout: 15000,
      maxWait: 7000,
    },
  );
}

/** The signed-in customer's own orders. */
export async function listMyOrders(
  userId: string,
  { page, limit, status }: ListMyOrdersQuery,
): Promise<ListOrdersResult<Order>> {
  const { skip, take, page: safePage, limit: safeLimit } = getPaginationParams({ page, limit });

  const where: PrismaTypes.OrderWhereInput = { userId };
  if (status) where.status = status;

  const [orders, total] = await prisma.$transaction([
    prisma.order.findMany({
      where,
      select: orderSelect,
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    }),
    prisma.order.count({ where }),
  ]);

  return { orders, total, page: safePage, limit: safeLimit };
}

/**
 * One order.
 *
 * A customer may only read their own; an admin may read any. The "not found"
 * message is identical in both cases so the endpoint cannot be used to probe
 * which order ids exist.
 */
export async function getOrderById(
  orderId: string,
  { userId, isAdmin = false }: { userId?: string; isAdmin?: boolean },
): Promise<Order | AdminOrder> {
  if (isAdmin) {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: adminOrderSelect,
    });
    if (!order) throw ApiError.notFound('Order not found.');
    return order;
  }

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: { ...orderSelect, userId: true },
  });

  if (!order || order.userId !== userId) {
    throw ApiError.notFound('Order not found.');
  }

  // The owner id was only read to authorise; it is not part of the customer
  // payload.
  const { userId: _ownerId, ...rest } = order;
  return rest;
}

const ORDER_SORTS = {
  newest: { createdAt: 'desc' },
  oldest: { createdAt: 'asc' },
  total_asc: { total: 'asc' },
  total_desc: { total: 'desc' },
} as const satisfies Record<OrderSort, PrismaTypes.OrderOrderByWithRelationInput>;

/** Admin: paginated order list with filters. */
export async function listAllOrders({
  page,
  limit,
  status,
  paymentStatus,
  search,
  sort,
}: ListAllOrdersQuery): Promise<ListOrdersResult<AdminOrder>> {
  const { skip, take, page: safePage, limit: safeLimit } = getPaginationParams({ page, limit });

  const where: PrismaTypes.OrderWhereInput = {};
  if (status) where.status = status;
  if (paymentStatus) where.paymentStatus = paymentStatus;
  if (search) {
    where.OR = [
      { orderNumber: { contains: search, mode: 'insensitive' } },
      { user: { email: { contains: search, mode: 'insensitive' } } },
      { user: { fullName: { contains: search, mode: 'insensitive' } } },
    ];
  }

  const orderBy: PrismaTypes.OrderOrderByWithRelationInput =
    ORDER_SORTS[sort] ?? ORDER_SORTS.newest;

  const [orders, total] = await prisma.$transaction([
    prisma.order.findMany({ where, select: adminOrderSelect, orderBy, skip, take }),
    prisma.order.count({ where }),
  ]);

  return { orders, total, page: safePage, limit: safeLimit };
}

/**
 * Admin: moves an order through its lifecycle.
 *
 * Cancelling an order that has not shipped returns its units to stock, inside
 * the same transaction as the status change.
 */
export async function updateOrderStatus(
  orderId: string,
  { status, paymentStatus }: UpdateOrderStatusInput,
): Promise<AdminOrder> {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      select: {
        id: true,
        status: true,
        paymentStatus: true,
        items: { select: { productId: true, quantity: true } },
      },
    });

    if (!order) throw ApiError.notFound('Order not found.');

    if (order.status !== status) {
      const allowed: readonly OrderStatus[] = ALLOWED_TRANSITIONS[order.status] ?? [];
      if (!allowed.includes(status)) {
        throw ApiError.badRequest(
          `An order cannot move from ${order.status} to ${status}.` +
            (allowed.length ? ` Allowed next: ${allowed.join(', ')}.` : ' This status is final.'),
          [{ field: 'status', message: 'Invalid status transition' }],
        );
      }
    }

    const data: PrismaTypes.OrderUpdateInput = { status };
    if (paymentStatus) data.paymentStatus = paymentStatus;

    // Restock on cancellation so inventory is not lost.
    if (status === 'CANCELLED' && order.status !== 'CANCELLED') {
      for (const item of order.items) {
        if (!item.productId) continue; // product was deleted; nothing to restock
        // eslint-disable-next-line no-await-in-loop
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        });
      }
      if (!paymentStatus && order.paymentStatus === 'PAID') data.paymentStatus = 'REFUNDED';
    }

    // Delivery settles a cash-on-delivery payment.
    if (status === 'DELIVERED' && !paymentStatus && order.paymentStatus === 'PENDING') {
      data.paymentStatus = 'PAID';
    }

    return tx.order.update({ where: { id: orderId }, data, select: adminOrderSelect });
  });
}
