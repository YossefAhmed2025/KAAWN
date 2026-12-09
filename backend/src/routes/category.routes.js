import { Router } from 'express';
import * as categoryController from '../controllers/category.controller.js';
import { optionalAuthenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { listCategoriesQuery } from '../validators/category.validator.js';
import { slugParam } from '../validators/common.validator.js';

const router = Router();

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
