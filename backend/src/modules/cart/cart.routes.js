import { Router } from 'express'
import * as cartController from './cart.controller.js'
import { authenticate } from '../../shared/middlewares/auth.middleware.js'
import { validate } from '../../shared/middlewares/validate.middleware.js'
import { idParam } from '../../shared/validators/common.validator.js'
import { addCartItemSchema, updateCartItemSchema } from './cart.validator.js'
const router = Router()

// A cart always belongs to an authenticated user.
router.use(authenticate)
router.get('/', cartController.getCart)
router.post(
  '/items',
  validate({
    body: addCartItemSchema,
  }),
  cartController.addItem,
)
router.patch(
  '/items/:id',
  validate({
    params: idParam,
    body: updateCartItemSchema,
  }),
  cartController.updateItem,
)
router.delete(
  '/items/:id',
  validate({
    params: idParam,
  }),
  cartController.removeItem,
)
router.delete('/', cartController.clearCart)
export default router
