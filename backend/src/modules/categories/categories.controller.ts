import * as categoryService from './categories.service.js';
import { asyncHandler } from '../../shared/utils/asyncHandler.js';
import { buildPagination, sendCreated, sendSuccess } from '../../shared/utils/apiResponse.js';
import { serializeDecimals } from '../../shared/utils/helpers.js';
import { isAdmin } from '../../shared/utils/isAdmin.js';
import type { AuthedRequest, TypedRequest } from '../../shared/types/http.js';
import type { IdParam, SlugParam } from '../../shared/validators/common.validator.js';
import type {
  CreateCategoryInput,
  ListCategoriesQuery,
  UpdateCategoryInput,
} from './categories.validator.js';

/**
 * GET /api/categories
 * Public. `includeInactive=true` is honoured for admins only, so a hidden
 * category can never leak to the storefront.
 */
export const listCategories = asyncHandler<TypedRequest<unknown, ListCategoriesQuery>>(
  async (req, res) => {
    const includeInactive = isAdmin(req) && req.query.includeInactive;

    const { categories, total, page, limit } = await categoryService.listCategories({
      ...req.query,
      includeInactive,
    });

    return sendSuccess(res, {
      message: 'Categories retrieved successfully',
      data: serializeDecimals(categories),
      pagination: buildPagination({ page, limit, total }),
    });
  },
);

/** GET /api/categories/:slug */
export const getCategoryBySlug = asyncHandler<TypedRequest<unknown, unknown, SlugParam>>(
  async (req, res) => {
    const category = await categoryService.getCategoryBySlug(req.params.slug, {
      includeInactive: isAdmin(req),
    });

    return sendSuccess(res, {
      message: 'Category retrieved successfully',
      data: serializeDecimals(category),
    });
  },
);

/** POST /api/admin/categories */
export const createCategory = asyncHandler<AuthedRequest<CreateCategoryInput>>(
  async (req, res) => {
    const category = await categoryService.createCategory(req.body);
    return sendCreated(res, {
      message: 'Category created successfully',
      data: serializeDecimals(category),
    });
  },
);

/** PATCH /api/admin/categories/:id */
export const updateCategory = asyncHandler<
  AuthedRequest<UpdateCategoryInput, unknown, IdParam>
>(async (req, res) => {
  const category = await categoryService.updateCategory(req.params.id, req.body);
  return sendSuccess(res, {
    message: 'Category updated successfully',
    data: serializeDecimals(category),
  });
});

/** DELETE /api/admin/categories/:id */
export const deleteCategory = asyncHandler<AuthedRequest<unknown, unknown, IdParam>>(
  async (req, res) => {
    const result = await categoryService.deleteCategory(req.params.id);
    return sendSuccess(res, { message: 'Category deleted successfully', data: result });
  },
);
