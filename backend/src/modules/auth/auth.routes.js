import { Router } from 'express'
import * as authController from './auth.controller.js'
import { authenticate } from '../../shared/middlewares/auth.middleware.js'
import { validate } from '../../shared/middlewares/validate.middleware.js'
import { authLimiter } from '../../shared/middlewares/rateLimit.middleware.js'
import { loginSchema, registerSchema } from './auth.validator.js'
const router = Router()

// Credential endpoints are rate limited to blunt brute-force attempts.
router.post(
  '/register',
  authLimiter,
  validate({
    body: registerSchema,
  }),
  authController.register,
)
router.post(
  '/login',
  authLimiter,
  validate({
    body: loginSchema,
  }),
  authController.login,
)
router.post('/logout', authController.logout)
router.get('/me', authenticate, authController.getMe)
export default router
