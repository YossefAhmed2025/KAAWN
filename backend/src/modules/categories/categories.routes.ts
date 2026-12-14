import { Router } from 'express';
import * as categoryController from './categories.controller.js';
import { optionalAuthenticate } from '../../shared/middlewares/auth.middleware.js';
import { validate } from '../../shared/middlewares/validate.middleware.js';
import { slugParam } from '../../shared/validators/common.validator.js';
import { listCategoriesQuery } from './categories.validator.js';

const router: Router = Router();

// Public, but an admin token unlocks inactive categories.
router.get(
  '/',
  optionalAuthenticate,
  validate({ query: listCategoriesQuery }),
  categoryController.listCategories,
);

router.get(
  '/:slug',
  optionalAuthenticate,
  validate({ params: slugParam }),
  categoryController.getCategoryBySlug,
);

export default router;
