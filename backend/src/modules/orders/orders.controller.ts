import * as orderService from './orders.service.js';
import { asyncHandler } from '../../shared/utils/asyncHandler.js';
import { buildPagination, sendCreated, sendSuccess } from '../../shared/utils/apiResponse.js';
import { serializeDecimals } from '../../shared/utils/helpers.js';
import type { AuthedRequest } from '../../shared/types/http.js';
import type { IdParam } from '../../shared/validators/common.validator.js';
import type { CreateOrderInput, ListMyOrdersQuery } from './orders.validator.js';

/**
 * POST /api/orders
 * Builds the order from the server-side cart. No prices are read from the body.
 */
export const createOrder = asyncHandler<AuthedRequest<CreateOrderInput>>(async (req, res) => {
  const order = await orderService.createOrder(req.user.id, req.body);
  return sendCreated(res, {
    message: 'Order placed successfully',
    data: serializeDecimals(order),
  });
});

/** GET /api/orders/my-orders */
export const listMyOrders = asyncHandler<AuthedRequest<unknown, ListMyOrdersQuery>>(
  async (req, res) => {
    const { orders, total, page, limit } = await orderService.listMyOrders(req.user.id, req.query);

    return sendSuccess(res, {
      message: 'Orders retrieved successfully',
      data: serializeDecimals(orders),
      pagination: buildPagination({ page, limit, total }),
    });
  },
);

/** GET /api/orders/:id */
export const getMyOrder = asyncHandler<AuthedRequest<unknown, unknown, IdParam>>(
  async (req, res) => {
    const order = await orderService.getOrderById(req.params.id, {
      userId: req.user.id,
      isAdmin: false,
    });

    return sendSuccess(res, {
      message: 'Order retrieved successfully',
      data: serializeDecimals(order),
    });
  },
);
