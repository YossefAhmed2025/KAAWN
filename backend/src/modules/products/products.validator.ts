import { z } from 'zod';
import {
  booleanFlag,
  imageReference,
  optionalUrl,
  paginationQuery,
} from '../../shared/validators/common.validator.js';

/** Kept as a readonly tuple so `z.enum` produces a literal union, not `string`. */
const MODEL_FORMATS = ['GLB', 'GLTF', 'USDZ', 'FBX', 'OBJ'] as const;

const money = z.coerce
  .number({ message: 'Must be a number' })
  .nonnegative('Must be zero or greater')
  .max(99999999.99, 'Value is too large')
  .refine((value) => Number.isFinite(value), 'Must be a finite number');

/** Free-form technical specifications, e.g. { "Battery life": "8 hours" }. */
const specifications = z
  .record(
    z.string().min(1).max(80),
    z.union([z.string().max(500), z.number(), z.boolean(), z.null()]),
  )
  .default({});

/** Bullet-point feature list. */
const features = z.array(z.string().trim().min(1).max(300)).max(50).default([]);

const galleryImages = z
  .array(
    z.object({
      imageUrl: imageReference,
      altText: z
        .union([z.literal(''), z.string().trim().max(200)])
        .transform((value) => value || null)
        .nullish(),
      sortOrder: z.coerce.number().int().min(0).max(999).optional(),
    }),
  )
  .max(20, 'A product may have at most 20 gallery images')
  .optional();

const slug = z
  .string()
  .trim()
  .toLowerCase()
  .max(200)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    'Slug may contain only lowercase letters, numbers and hyphens',
  );

const model3DFormat = z
  .union([z.literal(''), z.enum(MODEL_FORMATS)])
  .transform((value) => value || null)
  .nullish();

const compareAtPrice = z
  .union([z.literal(''), z.null(), money])
  .transform((value) => (value === '' ? null : value))
  .nullish();

const shortDescription = z
  .union([z.literal(''), z.string().trim().max(300)])
  .transform((value) => value || null)
  .nullish();

export const createProductSchema = z
  .object({
    name: z.string().trim().min(2, 'Product name must be at least 2 characters long').max(180),
    slug: slug.optional(),
    description: z
      .string()
      .trim()
      .min(10, 'Description must be at least 10 characters long')
      .max(20000),
    shortDescription,
    price: money,
    compareAtPrice,
    stock: z.coerce.number().int().min(0, 'Stock cannot be negative').max(1000000).default(0),
    categoryId: z.string().trim().min(1, 'A category is required').max(64),
    mainImage: imageReference,
    model3DUrl: optionalUrl,
    model3DFormat,
    specifications,
    features,
    images: galleryImages,
    isFeatured: z.coerce.boolean().default(false),
    isActive: z.coerce.boolean().default(true),
  })
  .strict()
  .refine((data) => data.compareAtPrice == null || data.compareAtPrice > data.price, {
    message: 'compareAtPrice must be greater than price',
    path: ['compareAtPrice'],
  })
  .refine((data) => !data.model3DUrl || Boolean(data.model3DFormat), {
    message: 'model3DFormat is required when a 3D model URL is provided',
    path: ['model3DFormat'],
  });

export const updateProductSchema = z
  .object({
    name: z.string().trim().min(2).max(180).optional(),
    slug: slug.optional(),
    description: z.string().trim().min(10).max(20000).optional(),
    shortDescription,
    price: money.optional(),
    compareAtPrice,
    stock: z.coerce.number().int().min(0).max(1000000).optional(),
    categoryId: z.string().trim().min(1).max(64).optional(),
    // `.optional()`, NOT `optionalImageReference`: `Product.mainImage` is a
    // non-null column, so a product may change its main image but never clear
    // it. The nullable variant used to be here and turned `mainImage: ""` into
    // a null write, which PostgreSQL rejected as a 500 well after validation
    // had already passed.
    mainImage: imageReference.optional(),
    model3DUrl: optionalUrl,
    model3DFormat,
    specifications: specifications.optional(),
    features: features.optional(),
    images: galleryImages,
    isFeatured: z.coerce.boolean().optional(),
    isActive: z.coerce.boolean().optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one field to update',
  });

export const listProductsQuery = z
  .object({
    ...paginationQuery,
    search: z.string().trim().max(160).optional(),
    category: z.string().trim().max(200).optional(), // category slug
    categoryId: z.string().trim().max(64).optional(),
    minPrice: z.coerce.number().nonnegative().optional(),
    maxPrice: z.coerce.number().nonnegative().optional(),
    inStock: booleanFlag.optional(),
    featured: booleanFlag.optional(),
    has3DModel: booleanFlag.optional(),
    sort: z
      .enum(['newest', 'oldest', 'price_asc', 'price_desc', 'name_asc', 'name_desc', 'featured'])
      .default('newest'),
    includeInactive: booleanFlag.default(false),
  })
  .strip()
  .refine(
    (data) => data.minPrice == null || data.maxPrice == null || data.minPrice <= data.maxPrice,
    {
      message: 'minPrice cannot be greater than maxPrice',
      path: ['minPrice'],
    },
  );

export const featuredProductsQuery = z
  .object({ limit: z.coerce.number().int().positive().max(50).default(8) })
  .strip();

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type ListProductsQuery = z.infer<typeof listProductsQuery>;
export type FeaturedProductsQuery = z.infer<typeof featuredProductsQuery>;
export type ProductSort = ListProductsQuery['sort'];
