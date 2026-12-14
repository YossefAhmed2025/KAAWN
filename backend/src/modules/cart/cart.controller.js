import * as cartService from './cart.service.js'
import { asyncHandler } from '../../shared/utils/asyncHandler.js'
import { sendCreated, sendSuccess } from '../../shared/utils/apiResponse.js'
import { serializeDecimals } from '../../shared/utils/helpers.js'
/** GET /api/cart */
export const getCart = asyncHandler(async (req, res) => {
  const cart = await cartService.getCart(req.user.id)
  return sendSuccess(res, {
    message: 'Cart retrieved successfully',
    data: serializeDecimals(cart),
  })
})

/** POST /api/cart/items */
export const addItem = asyncHandler(async (req, res) => {
  const cart = await cartService.addItem(req.user.id, req.body)
  return sendCreated(res, {
    message: 'Item added to cart successfully',
    data: serializeDecimals(cart),
  })
})

/** PATCH /api/cart/items/:id */
export const updateItem = asyncHandler(async (req, res) => {
  const cart = await cartService.updateItem(req.user.id, req.params.id, req.body.quantity)
  return sendSuccess(res, {
    message: 'Cart item updated successfully',
    data: serializeDecimals(cart),
  })
})

/** DELETE /api/cart/items/:id */
export const removeItem = asyncHandler(async (req, res) => {
  const cart = await cartService.removeItem(req.user.id, req.params.id)
  return sendSuccess(res, {
    message: 'Item removed from cart successfully',
    data: serializeDecimals(cart),
  })
})

/** DELETE /api/cart */
export const clearCart = asyncHandler(async (req, res) => {
  const result = await cartService.clearCart(req.user.id)
  return sendSuccess(res, {
    message: 'Cart cleared successfully',
    data: result,
  })
})
