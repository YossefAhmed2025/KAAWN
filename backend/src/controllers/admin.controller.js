import * as orderService from '../services/order.service.js';
import * as adminService from '../services/admin.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { buildPagination, sendSuccess } from '../utils/apiResponse.js';
import { serializeDecimals } from '../utils/helpers.js';

/** GET /api/admin/dashboard/stats */
export const getDashboardStats = asyncHandler(async (_req, res) => {
  const [stats, statusBreakdown] = await Promise.all([
    adminService.getDashboardStats(),
    adminService.getOrderStatusBreakdown(),
  ]);

  return sendSuccess(res, {
    message: 'Dashboard statistics retrieved successfully',
    data: serializeDecimals({ ...stats, statusBreakdown }),
  });
});

/** GET /api/admin/orders */
export const listAllOrders = asyncHandler(async (req, res) => {
  const { orders, total, page, limit } = await orderService.listAllOrders(req.query);

  return sendSuccess(res, {
    message: 'Orders retrieved successfully',
    data: serializeDecimals(orders),
    pagination: buildPagination({ page, limit, total }),
  });
});

/** GET /api/admin/orders/:id */
export const getOrderById = asyncHandler(async (req, res) => {
  const order = await orderService.getOrderById(req.params.id, { isAdmin: true });

  return sendSuccess(res, {
    message: 'Order retrieved successfully',
    data: serializeDecimals(order),
  });
});

/** PATCH /api/admin/orders/:id/status */
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await orderService.updateOrderStatus(req.params.id, req.body);

  return sendSuccess(res, {
    message: 'Order status updated successfully',
    data: serializeDecimals(order),
  });
});
