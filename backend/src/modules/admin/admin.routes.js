import { Router } from 'express'
import * as adminController from './admin.controller.js'
import * as categoryController from '../categories/categories.controller.js'
import * as productController from '../products/products.controller.js'
import * as userController from '../users/users.controller.js'
import * as uploadController from '../uploads/uploads.controller.js'
import { authenticate } from '../../shared/middlewares/auth.middleware.js'
import { requireAdmin } from '../../shared/middlewares/admin.middleware.js'
import { validate } from '../../shared/middlewares/validate.middleware.js'
import { uploadMany, uploadSingle } from '../../shared/middlewares/upload.middleware.js'
import { uploadLimiter } from '../../shared/middlewares/rateLimit.middleware.js'
import { idParam } from '../../shared/validators/common.validator.js'
import { createCategorySchema, updateCategorySchema } from '../categories/categories.validator.js'
import { createProductSchema, listProductsQuery, updateProductSchema } from '../products/products.validator.js'
import { listAllOrdersQuery, updateOrderStatusSchema } from '../orders/orders.validator.js'
import { listUsersQuery, updateUserRoleSchema } from '../users/users.validator.js'
const router = Router()

/**
 * Every route in this file is admin-only.
 *
 * `authenticate` then `requireAdmin` are applied once, at router level, so a new
 * route added below cannot accidentally be left unprotected.
 *
 * The handlers themselves live in the module that owns the resource - the
 * product endpoints here reuse `products.controller`, not a second copy - so
 * admin and storefront can never drift apart in how they read or write a row.
 */
router.use(authenticate, requireAdmin)

// --- Dashboard -------------------------------------------------------------
router.get('/dashboard/stats', adminController.getDashboardStats)

// --- Categories ------------------------------------------------------------
router.post(
  '/categories',
  validate({
    body: createCategorySchema,
  }),
  categoryController.createCategory,
)
router.patch(
  '/categories/:id',
  validate({
    params: idParam,
    body: updateCategorySchema,
  }),
  categoryController.updateCategory,
)
router.delete(
  '/categories/:id',
  validate({
    params: idParam,
  }),
  categoryController.deleteCategory,
)

// --- Products --------------------------------------------------------------
router.get(
  '/products',
  validate({
    query: listProductsQuery,
  }),
  productController.listProducts,
)
router.get(
  '/products/:id',
  validate({
    params: idParam,
  }),
  productController.getProductById,
)
router.post(
  '/products',
  validate({
    body: createProductSchema,
  }),
  productController.createProduct,
)
router.patch(
  '/products/:id',
  validate({
    params: idParam,
    body: updateProductSchema,
  }),
  productController.updateProduct,
)
router.delete(
  '/products/:id',
  validate({
    params: idParam,
  }),
  productController.deleteProduct,
)

// --- Orders ----------------------------------------------------------------
router.get(
  '/orders',
  validate({
    query: listAllOrdersQuery,
  }),
  adminController.listAllOrders,
)
router.get(
  '/orders/:id',
  validate({
    params: idParam,
  }),
  adminController.getOrderById,
)
router.patch(
  '/orders/:id/status',
  validate({
    params: idParam,
    body: updateOrderStatusSchema,
  }),
  adminController.updateOrderStatus,
)

// --- Users -----------------------------------------------------------------
router.get(
  '/users',
  validate({
    query: listUsersQuery,
  }),
  userController.listUsers,
)
router.patch(
  '/users/:id/role',
  validate({
    params: idParam,
    body: updateUserRoleSchema,
  }),
  userController.updateUserRole,
)

// --- Asset uploads (images + 3D models) ------------------------------------
router.get('/uploads/info', uploadController.getUploadInfo)
router.post('/uploads', uploadLimiter, uploadSingle, uploadController.uploadFile)
router.post('/uploads/batch', uploadLimiter, uploadMany, uploadController.uploadFiles)
export default router
