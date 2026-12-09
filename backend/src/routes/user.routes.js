import { Router } from 'express';
import * as userController from '../controllers/user.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { changePasswordSchema, updateProfileSchema } from '../validators/auth.validator.js';

const router = Router();

// Every route below belongs to the signed-in user.
router.use(authenticate);

router.get('/profile', userController.getProfile);
router.patch('/profile', validate({ body: updateProfileSchema }), userController.updateProfile);
router.patch(
  '/change-password',
  validate({ body: changePasswordSchema }),
  userController.changePassword,
);

export default router;
