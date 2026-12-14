import { z } from 'zod';

const quantity = z.coerce
  .number({ message: 'Quantity must be a number' })
  .int('Quantity must be a whole number')
  .positive('Quantity must be at least 1')
  .max(999, 'Quantity may not exceed 999');

export const addCartItemSchema = z
  .object({
    productId: z.string().trim().min(1, 'A productId is required').max(64),
    quantity: quantity.default(1),
  })
  .strict();

export const updateCartItemSchema = z
  .object({
    quantity,
  })
  .strict();

export type AddCartItemInput = z.infer<typeof addCartItemSchema>;
export type UpdateCartItemInput = z.infer<typeof updateCartItemSchema>;
