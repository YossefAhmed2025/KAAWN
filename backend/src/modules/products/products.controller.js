import * as productService from './products.service.js'
import { asyncHandler } from '../../shared/utils/asyncHandler.js'
import { buildPagination, sendCreated, sendSuccess } from '../../shared/utils/apiResponse.js'
import { serializeDecimals } from '../../shared/utils/helpers.js'
import { isAdmin } from '../../shared/utils/isAdmin.js'
/**
 * GET /api/products
 * Search, category filter, price range, stock/featured/3D filters, sorting and
 * pagination. Inactive products are visible to admins only.
 */
export const listProducts = asyncHandler(async (req, res) => {
  const includeInactive = isAdmin(req) && req.query.includeInactive
  const { products, total, page, limit } = await productService.listProducts({
    ...req.query,
    includeInactive,
  })
  return sendSuccess(res, {
    message: 'Products retrieved successfully',
    data: serializeDecimals(products),
    pagination: buildPagination({
      page,
      limit,
      total,
    }),
  })
})

/** GET /api/products/featured */
export const listFeaturedProducts = asyncHandler(async (req, res) => {
  const products = await productService.listFeaturedProducts(req.query)
  return sendSuccess(res, {
    message: 'Featured products retrieved successfully',
    data: serializeDecimals(products),
  })
})

/** GET /api/products/:slug */
export const getProductBySlug = asyncHandler(async (req, res) => {
  const product = await productService.getProductBySlug(req.params.slug, {
    includeInactive: isAdmin(req),
  })
  return sendSuccess(res, {
    message: 'Product retrieved successfully',
    data: serializeDecimals(product),
  })
})

/** GET /api/admin/products/:id */
export const getProductById = asyncHandler(async (req, res) => {
  const product = await productService.getProductById(req.params.id)
  return sendSuccess(res, {
    message: 'Product retrieved successfully',
    data: serializeDecimals(product),
  })
})

/** POST /api/admin/products */
export const createProduct = asyncHandler(async (req, res) => {
  const product = await productService.createProduct(req.body)
  return sendCreated(res, {
    message: 'Product created successfully',
    data: serializeDecimals(product),
  })
})

/** PATCH /api/admin/products/:id */
export const updateProduct = asyncHandler(async (req, res) => {
  const product = await productService.updateProduct(req.params.id, req.body)
  return sendSuccess(res, {
    message: 'Product updated successfully',
    data: serializeDecimals(product),
  })
})

/** DELETE /api/admin/products/:id */
export const deleteProduct = asyncHandler(async (req, res) => {
  const result = await productService.deleteProduct(req.params.id)
  return sendSuccess(res, {
    message: result.archived ? result.message : 'Product deleted successfully',
    data: serializeDecimals(result),
  })
})
