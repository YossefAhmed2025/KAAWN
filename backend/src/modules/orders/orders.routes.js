import { Router } from 'express'
import * as orderController from './orders.controller.js'
import { authenticate } from '../../shared/middlewares/auth.middleware.js'
import { validate } from '../../shared/middlewares/validate.middleware.js'
import { checkoutLimiter } from '../../shared/middlewares/rateLimit.middleware.js'
import { idParam } from '../../shared/validators/common.validator.js'
import { createOrderSchema, listMyOrdersQuery } from './orders.validator.js'
const router = Router()
router.use(authenticate)
router.post(
  '/',
  checkoutLimiter,
  validate({
    body: createOrderSchema,
  }),
  orderController.createOrder,
)
router.get(
  '/my-orders',
  validate({
    query: listMyOrdersQuery,
  }),
  orderController.listMyOrders,
)
router.get(
  '/:id',
  validate({
    params: idParam,
  }),
  orderController.getMyOrder,
)
export default router
