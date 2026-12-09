import { Router } from 'express';
import * as orderController from '../controllers/order.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { createOrderSchema, listMyOrdersQuery } from '../validators/order.validator.js';
import { idParam } from '../validators/common.validator.js';
import { checkoutLimiter } from '../middlewares/rateLimit.middleware.js';

const router = Router();

router.use(authenticate);

router.post('/', checkoutLimiter, validate({ body: createOrderSchema }), orderController.createOrder);
router.get('/my-orders', validate({ query: listMyOrdersQuery }), orderController.listMyOrders);
router.get('/:id', validate({ params: idParam }), orderController.getMyOrder);

export default router;
