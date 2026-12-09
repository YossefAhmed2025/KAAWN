import { prisma } from '../config/database.js';
import { ApiError } from '../utils/ApiError.js';
import { generateUniqueSlug, getPaginationParams } from '../utils/helpers.js';

const categorySelect = {
  id: true,
  name: true,
  slug: true,
  description: true,
  image: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
};

/**
 * Lists categories.
 * `includeInactive` is only honoured for admin callers - the controller decides.
 */
export async function listCategories({
  page,
  limit,
  search,
  includeInactive = false,
  withProductCount = true,
} = {}) {
  const { skip, take, page: safePage, limit: safeLimit } = getPaginationParams({ page, limit });

  const where = {};
  if (!includeInactive) where.isActive = true;
  if (search) where.name = { contains: search, mode: 'insensitive' };

  const select = { ...categorySelect };
  if (withProductCount) {
    // Public callers should only see the number of *visible* products.
    select._count = {
      select: { products: includeInactive ? true : { where: { isActive: true } } },
    };
  }

  const [categories, total] = await prisma.$transaction([
    prisma.category.findMany({ where, select, orderBy: { name: 'asc' }, skip, take }),
    prisma.category.count({ where }),
  ]);

  const shaped = categories.map(({ _count, ...category }) => ({
    ...category,
    ...(_count ? { productCount: _count.products } : {}),
  }));

  return { categories: shaped, total, page: safePage, limit: safeLimit };
}

/** Fetches one category by slug, with its visible products. */
export async function getCategoryBySlug(slug, { includeInactive = false } = {}) {
  const category = await prisma.category.findUnique({
    where: { slug },
    select: {
      ...categorySelect,
      products: {
        where: includeInactive ? {} : { isActive: true },
        select: {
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
        },
        orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
      },
    },
  });

  if (!category || (!includeInactive && !category.isActive)) {
    throw ApiError.notFound('Category not found.');
  }

  return category;
}

/** Admin: creates a category, deriving a unique slug from the name when needed. */
export async function createCategory({ name, slug, description, image, isActive }) {
  const finalSlug = slug
    ? await assertSlugAvailable(slug)
    : await generateUniqueSlug(prisma.category, name);

  return prisma.category.create({
    data: { name, slug: finalSlug, description, image, isActive },
    select: categorySelect,
  });
}

/** Admin: updates a category. */
export async function updateCategory(id, payload) {
  const existing = await prisma.category.findUnique({ where: { id }, select: { id: true, name: true } });
  if (!existing) throw ApiError.notFound('Category not found.');

  const data = { ...payload };
  if (payload.slug) {
    data.slug = await assertSlugAvailable(payload.slug, id);
  } else if (payload.name && payload.name !== existing.name) {
    data.slug = await generateUniqueSlug(prisma.category, payload.name, id);
  }

  return prisma.category.update({ where: { id }, data, select: categorySelect });
}

/**
 * Admin: deletes a category.
 *
 * Refused while products still reference it - silently cascading would delete
 * the catalogue. The admin is told to move or remove the products first, or to
 * deactivate the category instead.
 */
export async function deleteCategory(id) {
  const category = await prisma.category.findUnique({
    where: { id },
    select: { id: true, name: true, _count: { select: { products: true } } },
  });
  if (!category) throw ApiError.notFound('Category not found.');

  if (category._count.products > 0) {
    throw ApiError.conflict(
      `"${category.name}" still contains ${category._count.products} product(s). ` +
        'Move or delete them first, or set isActive to false to hide the category.',
    );
  }

  await prisma.category.delete({ where: { id } });
  return { id, deleted: true };
}

/** Throws if the slug is taken by a different row. */
async function assertSlugAvailable(slug, ignoreId) {
  const owner = await prisma.category.findUnique({ where: { slug }, select: { id: true } });
  if (owner && owner.id !== ignoreId) {
    throw ApiError.conflict('This slug is already in use.', [
      { field: 'slug', message: 'Already taken' },
    ]);
  }
  return slug;
}
