import { z } from 'zod';
import {
  booleanFlag,
  optionalImageReference,
  paginationQuery,
} from '../../shared/validators/common.validator.js';

const name = z
  .string()
  .trim()
  .min(2, 'Category name must be at least 2 characters long')
  .max(120, 'Category name must be at most 120 characters long');

const slug = z
  .string()
  .trim()
  .toLowerCase()
  .min(2)
  .max(140)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    'Slug may contain only lowercase letters, numbers and hyphens',
  );

const description = z
  .union([z.literal(''), z.string().trim().max(2000)])
  .transform((value) => (value === '' ? null : value))
  .nullish();

export const createCategorySchema = z
  .object({
    name,
    slug: slug.optional(), // derived from the name when omitted
    description,
    image: optionalImageReference,
    isActive: z.coerce.boolean().default(true),
  })
  .strict();

export const updateCategorySchema = z
  .object({
    name: name.optional(),
    slug: slug.optional(),
    description,
    image: optionalImageReference,
    isActive: z.coerce.boolean().optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one field to update',
  });

export const listCategoriesQuery = z
  .object({
    ...paginationQuery,
    limit: z.coerce.number().int().positive().max(100).default(50),
    search: z.string().trim().max(120).optional(),
    // Admins may pass includeInactive=true; it is ignored for public callers.
    includeInactive: booleanFlag.default(false),
    withProductCount: booleanFlag.default(true),
  })
  .strip();

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
export type ListCategoriesQuery = z.infer<typeof listCategoriesQuery>;
