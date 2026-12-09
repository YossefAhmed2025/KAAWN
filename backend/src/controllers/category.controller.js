import * as categoryService from '../services/category.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { buildPagination, sendCreated, sendSuccess } from '../utils/apiResponse.js';
import { serializeDecimals } from '../utils/helpers.js';

/** True only when the request carries an authenticated ADMIN. */
const isAdmin = (req) => req.user?.role === 'ADMIN';

/**
 * GET /api/categories
 * Public. `includeInactive=true` is honoured for admins only, so a hidden
 * category can never leak to the storefront.
 */
export const listCategories = asyncHandler(async (req, res) => {
  const includeInactive = isAdmin(req) && req.query.includeInactive === true;

  const { categories, total, page, limit } = await categoryService.listCategories({
    ...req.query,
    includeInactive,
  });

  return sendSuccess(res, {
    message: 'Categories retrieved successfully',
    data: serializeDecimals(categories),
    pagination: buildPagination({ page, limit, total }),
  });
});

/** GET /api/categories/:slug */
export const getCategoryBySlug = asyncHandler(async (req, res) => {
  const category = await categoryService.getCategoryBySlug(req.params.slug, {
    includeInactive: isAdmin(req),
  });

  return sendSuccess(res, {
    message: 'Category retrieved successfully',
    data: serializeDecimals(category),
  });
});

/** POST /api/admin/categories */
export const createCategory = asyncHandler(async (req, res) => {
  const category = await categoryService.createCategory(req.body);
  return sendCreated(res, {
    message: 'Category created successfully',
    data: serializeDecimals(category),
  });
});

/** PATCH /api/admin/categories/:id */
export const updateCategory = asyncHandler(async (req, res) => {
  const category = await categoryService.updateCategory(req.params.id, req.body);
  return sendSuccess(res, {
    message: 'Category updated successfully',
    data: serializeDecimals(category),
  });
});

/** DELETE /api/admin/categories/:id */
export const deleteCategory = asyncHandler(async (req, res) => {
  const result = await categoryService.deleteCategory(req.params.id);
  return sendSuccess(res, { message: 'Category deleted successfully', data: result });
});
