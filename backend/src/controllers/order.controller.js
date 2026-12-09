import * as orderService from '../services/order.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { buildPagination, sendCreated, sendSuccess } from '../utils/apiResponse.js';
import { serializeDecimals } from '../utils/helpers.js';

/**
 * POST /api/orders
 * Builds the order from the server-side cart. No prices are read from the body.
 */
export const createOrder = asyncHandler(async (req, res) => {
  const order = await orderService.createOrder(req.user.id, req.body);
  return sendCreated(res, {
    message: 'Order placed successfully',
    data: serializeDecimals(order),
  });
});

/** GET /api/orders/my-orders */
export const listMyOrders = asyncHandler(async (req, res) => {
  const { orders, total, page, limit } = await orderService.listMyOrders(req.user.id, req.query);

  return sendSuccess(res, {
    message: 'Orders retrieved successfully',
    data: serializeDecimals(orders),
    pagination: buildPagination({ page, limit, total }),
  });
});

/** GET /api/orders/:id */
export const getMyOrder = asyncHandler(async (req, res) => {
  const order = await orderService.getOrderById(req.params.id, {
    userId: req.user.id,
    isAdmin: false,
  });

  return sendSuccess(res, {
    message: 'Order retrieved successfully',
    data: serializeDecimals(order),
  });
});
