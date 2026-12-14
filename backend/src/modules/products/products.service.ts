import type { Prisma } from '@prisma/client';
import { prisma } from '../../config/database.js';
import { ApiError } from '../../shared/utils/ApiError.js';
import { generateUniqueSlug, getPaginationParams, toMoney } from '../../shared/utils/helpers.js';
import type {
  CreateProductInput,
  ListProductsQuery,
  ProductSort,
  UpdateProductInput,
} from './products.validator.js';

/** Fields returned in list/grid views - deliberately lighter than the detail view. */
const listSelect = {
  id: true,
  name: true,
  slug: true,
  shortDescription: true,
  price: true,
  compareAtPrice: true,
  stock: true,
  mainImage: true,
  model3DUrl: true,
  model3DFormat: true,
  isFeatured: true,
  isActive: true,
  createdAt: true,
  category: { select: { id: true, name: true, slug: true } },
} satisfies Prisma.ProductSelect;

/** Full product payload for the detail page, including the 3D asset and gallery. */
const detailSelect = {
  ...listSelect,
  description: true,
  specifications: true,
  features: true,
  updatedAt: true,
  categoryId: true,
  images: {
    select: { id: true, imageUrl: true, altText: true, sortOrder: true },
    orderBy: { sortOrder: 'asc' },
  },
} satisfies Prisma.ProductSelect;

export type ProductListItem = Prisma.ProductGetPayload<{ select: typeof listSelect }>;
export type ProductDetail = Prisma.ProductGetPayload<{ select: typeof detailSelect }>;

export interface ListProductsResult {
  products: ProductListItem[];
  total: number;
  page: number;
  limit: number;
}

const SORT_MAP = {
  newest: [{ createdAt: 'desc' }],
  oldest: [{ createdAt: 'asc' }],
  price_asc: [{ price: 'asc' }],
  price_desc: [{ price: 'desc' }],
  name_asc: [{ name: 'asc' }],
  name_desc: [{ name: 'desc' }],
  featured: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
} as const satisfies Record<ProductSort, Prisma.ProductOrderByWithRelationInput[]>;

/** The filters `buildProductWhere` understands. */
type ProductFilters = Partial<Omit<ListProductsQuery, 'page' | 'limit' | 'sort'>>;

/**
 * Builds the Prisma `where` clause for the public/admin product listing.
 * `includeInactive` is only ever true for admin callers.
 */
function buildProductWhere({
  search,
  category,
  categoryId,
  minPrice,
  maxPrice,
  inStock,
  featured,
  has3DModel,
  includeInactive,
}: ProductFilters): Prisma.ProductWhereInput {
  const where: Prisma.ProductWhereInput = {};

  if (!includeInactive) {
    where.isActive = true;
    // Hiding a category must also hide its products from the storefront.
    where.category = { isActive: true };
  }

  if (categoryId) where.categoryId = categoryId;
  if (category) {
    where.category = { ...(where.category as Prisma.CategoryWhereInput), slug: category };
  }

  if (minPrice != null || maxPrice != null) {
    const price: Prisma.DecimalFilter = {};
    if (minPrice != null) price.gte = toMoney(minPrice);
    if (maxPrice != null) price.lte = toMoney(maxPrice);
    where.price = price;
  }

  if (inStock === true) where.stock = { gt: 0 };
  if (inStock === false) where.stock = { lte: 0 };
  if (featured !== undefined) where.isFeatured = featured;
  if (has3DModel === true) where.model3DUrl = { not: null };
  if (has3DModel === false) where.model3DUrl = null;

  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { shortDescription: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
    ];
  }

  return where;
}

/** Paginated, filterable, sortable product listing. */
export async function listProducts(query: ListProductsQuery): Promise<ListProductsResult> {
  const { skip, take, page, limit } = getPaginationParams(query);
  const where = buildProductWhere(query);
  const orderBy: Prisma.ProductOrderByWithRelationInput[] = [
    ...(SORT_MAP[query.sort] ?? SORT_MAP.newest),
  ];

  const [products, total] = await prisma.$transaction([
    prisma.product.findMany({ where, select: listSelect, orderBy, skip, take }),
    prisma.product.count({ where }),
  ]);

  return { products, total, page, limit };
}

/** Featured products for the storefront hero/showcase. */
export async function listFeaturedProducts({
  limit = 8,
}: { limit?: number } = {}): Promise<ProductListItem[]> {
  return prisma.product.findMany({
    where: { isFeatured: true, isActive: true, category: { isActive: true } },
    select: listSelect,
    orderBy: { createdAt: 'desc' },
    take: limit,
  });
}

/** Product detail by slug. */
export async function getProductBySlug(
  slug: string,
  { includeInactive = false }: { includeInactive?: boolean } = {},
): Promise<ProductDetail> {
  const product = await prisma.product.findUnique({ where: { slug }, select: detailSelect });

  if (!product || (!includeInactive && (!product.isActive || !product.category))) {
    throw ApiError.notFound('Product not found.');
  }

  return product;
}

/** Admin: product detail by id. */
export async function getProductById(id: string): Promise<ProductDetail> {
  const product = await prisma.product.findUnique({ where: { id }, select: detailSelect });
  if (!product) throw ApiError.notFound('Product not found.');
  return product;
}

/** Admin: creates a product together with its gallery images. */
export async function createProduct({
  slug,
  name,
  categoryId,
  images,
  price,
  compareAtPrice,
  ...rest
}: CreateProductInput): Promise<ProductDetail> {
  await assertCategoryExists(categoryId);

  const finalSlug = slug
    ? await assertSlugAvailable(slug)
    : await generateUniqueSlug(prisma.product, name);

  return prisma.product.create({
    data: {
      ...rest,
      name,
      slug: finalSlug,
      categoryId,
      price: toMoney(price),
      compareAtPrice: compareAtPrice == null ? null : toMoney(compareAtPrice),
      images: images?.length
        ? {
            create: images.map((image, index) => ({
              imageUrl: image.imageUrl,
              altText: image.altText ?? null,
              sortOrder: image.sortOrder ?? index,
            })),
          }
        : undefined,
    },
    select: detailSelect,
  });
}

/**
 * Admin: updates a product.
 *
 * When `images` is supplied the gallery is replaced wholesale, inside a
 * transaction, so a partial failure cannot leave the product with half a
 * gallery. Omitting `images` leaves the existing gallery untouched.
 */
export async function updateProduct(
  id: string,
  payload: UpdateProductInput,
): Promise<ProductDetail> {
  const existing = await prisma.product.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      price: true,
      model3DUrl: true,
      model3DFormat: true,
    },
  });
  if (!existing) throw ApiError.notFound('Product not found.');

  const { images, slug, price, compareAtPrice, ...rest } = payload;
  const data: Prisma.ProductUncheckedUpdateInput = { ...rest };

  if (rest.categoryId) await assertCategoryExists(rest.categoryId);

  if (price !== undefined) data.price = toMoney(price);
  if (compareAtPrice !== undefined) {
    data.compareAtPrice = compareAtPrice == null ? null : toMoney(compareAtPrice);
  }

  if (slug) {
    data.slug = await assertSlugAvailable(slug, id);
  } else if (rest.name && rest.name !== existing.name) {
    data.slug = await generateUniqueSlug(prisma.product, rest.name, id);
  }

  // Guard the price/compareAtPrice invariant across partial updates too.
  const effectivePrice = price !== undefined ? toMoney(price) : existing.price;
  const effectiveCompare =
    compareAtPrice !== undefined
      ? compareAtPrice == null
        ? null
        : toMoney(compareAtPrice)
      : undefined;
  if (effectiveCompare != null && effectiveCompare.lte(effectivePrice)) {
    throw ApiError.unprocessable('Validation failed', [
      { field: 'compareAtPrice', message: 'compareAtPrice must be greater than price' },
    ]);
  }

  // Guard the 3D asset invariant across partial updates. A model URL without a
  // format is unloadable by a viewer, and a format without a URL is dead weight,
  // so the merged state is checked rather than just this request's fields.
  if (payload.model3DUrl !== undefined || payload.model3DFormat !== undefined) {
    const effectiveModelUrl =
      payload.model3DUrl !== undefined ? payload.model3DUrl : existing.model3DUrl;
    const effectiveModelFormat =
      payload.model3DFormat !== undefined ? payload.model3DFormat : existing.model3DFormat;

    if (effectiveModelUrl && !effectiveModelFormat) {
      throw ApiError.unprocessable('Validation failed', [
        {
          field: 'model3DFormat',
          message: 'model3DFormat is required when a 3D model URL is provided',
        },
      ]);
    }

    if (!effectiveModelUrl) {
      data.model3DUrl = null;
      data.model3DFormat = null;
    }
  }

  return prisma.$transaction(async (tx) => {
    if (images !== undefined) {
      await tx.productImage.deleteMany({ where: { productId: id } });
      if (images.length) {
        await tx.productImage.createMany({
          data: images.map((image, index) => ({
            productId: id,
            imageUrl: image.imageUrl,
            altText: image.altText ?? null,
            sortOrder: image.sortOrder ?? index,
          })),
        });
      }
    }

    return tx.product.update({ where: { id }, data, select: detailSelect });
  });
}

/** What `deleteProduct` reports back: a real delete, or a deactivation. */
export type DeleteProductResult =
  | { id: string; deleted: true; archived: false }
  | {
      id: string;
      name: string;
      isActive: boolean;
      deleted: false;
      archived: true;
      message: string;
    };

/**
 * Admin: deletes a product.
 *
 * A product that appears in an order is NOT deleted: it is deactivated instead,
 * so historical orders keep a working link back to it. Products never ordered
 * are deleted outright (their gallery cascades away).
 */
export async function deleteProduct(id: string): Promise<DeleteProductResult> {
  const product = await prisma.product.findUnique({
    where: { id },
    select: { id: true, name: true, _count: { select: { orderItems: true } } },
  });
  if (!product) throw ApiError.notFound('Product not found.');

  if (product._count.orderItems > 0) {
    const archived = await prisma.product.update({
      where: { id },
      data: { isActive: false, isFeatured: false },
      select: { id: true, name: true, isActive: true },
    });
    return {
      ...archived,
      deleted: false,
      archived: true,
      message:
        `"${product.name}" appears in ${product._count.orderItems} order item(s) and was ` +
        'deactivated instead of deleted, so order history stays intact.',
    };
  }

  await prisma.$transaction([
    prisma.cartItem.deleteMany({ where: { productId: id } }),
    prisma.product.delete({ where: { id } }),
  ]);

  return { id, deleted: true, archived: false };
}

async function assertCategoryExists(categoryId: string): Promise<{ id: string }> {
  const category = await prisma.category.findUnique({
    where: { id: categoryId },
    select: { id: true },
  });
  if (!category) {
    throw ApiError.badRequest('The selected category does not exist.', [
      { field: 'categoryId', message: 'Unknown category' },
    ]);
  }
  return category;
}

async function assertSlugAvailable(slug: string, ignoreId?: string): Promise<string> {
  const owner = await prisma.product.findUnique({ where: { slug }, select: { id: true } });
  if (owner && owner.id !== ignoreId) {
    throw ApiError.conflict('This slug is already in use.', [
      { field: 'slug', message: 'Already taken' },
    ]);
  }
  return slug;
}
