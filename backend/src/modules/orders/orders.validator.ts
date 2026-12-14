import { z } from 'zod';
import { paginationQuery } from '../../shared/validators/common.validator.js';

/** Readonly tuples so `z.enum` yields literal unions rather than `string`. */
export const ORDER_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'PROCESSING',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
] as const;

export const PAYMENT_METHODS = ['CASH_ON_DELIVERY', 'MOCK_PAYMENT'] as const;
export const PAYMENT_STATUSES = ['PENDING', 'PAID', 'FAILED', 'REFUNDED'] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

/**
 * The shipping address is stored as JSON, but it is still validated field by
 * field so malformed or oversized blobs never reach the database.
 */
const shippingAddressSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Recipient name is required').max(120),
    phone: z
      .string()
      .trim()
      .min(6, 'A contact phone number is required')
      .max(30)
      .regex(/^\+?[0-9\s()-]+$/, 'Phone number contains invalid characters'),
    country: z.string().trim().min(2, 'Country is required').max(80),
    city: z.string().trim().min(2, 'City is required').max(80),
    state: z
      .union([z.literal(''), z.string().trim().max(80)])
      .transform((value) => value || null)
      .nullish(),
    street: z.string().trim().min(4, 'Street address is required').max(240),
    buildingNumber: z
      .union([z.literal(''), z.string().trim().max(40)])
      .transform((value) => value || null)
      .nullish(),
    postalCode: z
      .union([z.literal(''), z.string().trim().max(20)])
      .transform((value) => value || null)
      .nullish(),
  })
  .strict();

export const createOrderSchema = z
  .object({
    // NOTE: no prices or totals are accepted from the client. Everything
    // monetary is recomputed server-side from the cart and product rows.
    shippingAddress: shippingAddressSchema,
    paymentMethod: z.enum(PAYMENT_METHODS).default('CASH_ON_DELIVERY'),
    notes: z
      .union([z.literal(''), z.string().trim().max(1000)])
      .transform((value) => value || null)
      .nullish(),
  })
  .strict();

export const updateOrderStatusSchema = z
  .object({
    status: z.enum(ORDER_STATUSES),
    paymentStatus: z.enum(PAYMENT_STATUSES).optional(),
  })
  .strict();

export const listMyOrdersQuery = z
  .object({
    ...paginationQuery,
    limit: z.coerce.number().int().positive().max(50).default(10),
    status: z.enum(ORDER_STATUSES).optional(),
  })
  .strip();

export const listAllOrdersQuery = z
  .object({
    ...paginationQuery,
    limit: z.coerce.number().int().positive().max(100).default(20),
    status: z.enum(ORDER_STATUSES).optional(),
    paymentStatus: z.enum(PAYMENT_STATUSES).optional(),
    search: z.string().trim().max(120).optional(), // order number or customer email
    sort: z.enum(['newest', 'oldest', 'total_asc', 'total_desc']).default('newest'),
  })
  .strip();

export type ShippingAddress = z.infer<typeof shippingAddressSchema>;
export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
export type ListMyOrdersQuery = z.infer<typeof listMyOrdersQuery>;
export type ListAllOrdersQuery = z.infer<typeof listAllOrdersQuery>;
export type OrderSort = ListAllOrdersQuery['sort'];
