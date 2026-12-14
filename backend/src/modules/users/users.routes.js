import { Router } from 'express'
import * as userController from './users.controller.js'
import { authenticate } from '../../shared/middlewares/auth.middleware.js'
import { validate } from '../../shared/middlewares/validate.middleware.js'
import { changePasswordSchema, updateProfileSchema } from './users.validator.js'
const router = Router()

// Every route below belongs to the signed-in user.
router.use(authenticate)
router.get('/profile', userController.getProfile)
router.patch(
  '/profile',
  validate({
    body: updateProfileSchema,
  }),
  userController.updateProfile,
)
router.patch(
  '/change-password',
  validate({
    body: changePasswordSchema,
  }),
  userController.changePassword,
)
export default router
