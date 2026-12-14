import * as cartService from './cart.service.js';
import { asyncHandler } from '../../shared/utils/asyncHandler.js';
import { sendCreated, sendSuccess } from '../../shared/utils/apiResponse.js';
import { serializeDecimals } from '../../shared/utils/helpers.js';
import type { AuthedRequest } from '../../shared/types/http.js';
import type { IdParam } from '../../shared/validators/common.validator.js';
import type { AddCartItemInput, UpdateCartItemInput } from './cart.validator.js';

/** GET /api/cart */
export const getCart = asyncHandler<AuthedRequest>(async (req, res) => {
  const cart = await cartService.getCart(req.user.id);
  return sendSuccess(res, {
    message: 'Cart retrieved successfully',
    data: serializeDecimals(cart),
  });
});

/** POST /api/cart/items */
export const addItem = asyncHandler<AuthedRequest<AddCartItemInput>>(async (req, res) => {
  const cart = await cartService.addItem(req.user.id, req.body);
  return sendCreated(res, {
    message: 'Item added to cart successfully',
    data: serializeDecimals(cart),
  });
});

/** PATCH /api/cart/items/:id */
export const updateItem = asyncHandler<AuthedRequest<UpdateCartItemInput, unknown, IdParam>>(
  async (req, res) => {
    const cart = await cartService.updateItem(req.user.id, req.params.id, req.body.quantity);
    return sendSuccess(res, {
      message: 'Cart item updated successfully',
      data: serializeDecimals(cart),
    });
  },
);

/** DELETE /api/cart/items/:id */
export const removeItem = asyncHandler<AuthedRequest<unknown, unknown, IdParam>>(
  async (req, res) => {
    const cart = await cartService.removeItem(req.user.id, req.params.id);
    return sendSuccess(res, {
      message: 'Item removed from cart successfully',
      data: serializeDecimals(cart),
    });
  },
);

/** DELETE /api/cart */
export const clearCart = asyncHandler<AuthedRequest>(async (req, res) => {
  const result = await cartService.clearCart(req.user.id);
  return sendSuccess(res, { message: 'Cart cleared successfully', data: result });
});
