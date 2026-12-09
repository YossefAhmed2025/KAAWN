import { Router } from 'express';
import * as productController from '../controllers/product.controller.js';
import { optionalAuthenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { featuredProductsQuery, listProductsQuery } from '../validators/product.validator.js';
import { slugParam } from '../validators/common.validator.js';

const router = Router();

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
