import { Router } from 'express';
import * as productController from './products.controller.js';
import { optionalAuthenticate } from '../../shared/middlewares/auth.middleware.js';
import { validate } from '../../shared/middlewares/validate.middleware.js';
import { slugParam } from '../../shared/validators/common.validator.js';
import { featuredProductsQuery, listProductsQuery } from './products.validator.js';

const router: Router = Router();

router.get(
  '/',
  optionalAuthenticate,
  validate({ query: listProductsQuery }),
  productController.listProducts,
);

// Declared before '/:slug' so "featured" is never captured as a slug.
router.get(
  '/featured',
  validate({ query: featuredProductsQuery }),
  productController.listFeaturedProducts,
);

router.get(
  '/:slug',
  optionalAuthenticate,
  validate({ params: slugParam }),
  productController.getProductBySlug,
);

export default router;
