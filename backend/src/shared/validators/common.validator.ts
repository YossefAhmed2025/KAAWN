import { z } from 'zod';

/**
 * Schema fragments reused by more than one module.
 *
 * Anything specific to a single feature lives in that module's own
 * `*.validator.ts`.
 */

/** A cuid primary key arriving as a route parameter. */
export const idParam = z.object({
  id: z.string().trim().min(1, 'An id is required').max(64),
});
export type IdParam = z.infer<typeof idParam>;

/** A URL-safe slug arriving as a route parameter. */
export const slugParam = z.object({
  slug: z
    .string()
    .trim()
    .min(1, 'A slug is required')
    .max(200)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/i, 'Slug may contain only letters, numbers and hyphens'),
});
export type SlugParam = z.infer<typeof slugParam>;

/** Shared page/limit query fields. */
export const paginationQuery = {
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(12),
};

/** An optional absolute http(s) URL, where an empty string means "clear it". */
export const optionalUrl = z
  .union([z.literal(''), z.url({ protocol: /^https?$/, message: 'Must be a valid http(s) URL' })])
  .transform((value) => (value === '' ? null : value))
  .nullish();

/** An image URL that may also be a server-relative path such as `/uploads/x.png`. */
export const imageReference = z
  .string()
  .trim()
  .min(1, 'An image URL is required')
  .max(2048)
  .refine(
    (value) => /^https?:\/\//i.test(value) || value.startsWith('/'),
    'Must be an absolute http(s) URL or a server-relative path starting with "/"',
  );

export const optionalImageReference = z
  .union([z.literal(''), imageReference])
  .transform((value) => (value === '' ? null : value))
  .nullish();

/** A `"true"` / `"false"` query string flag, parsed into a real boolean. */
export const booleanFlag = z.enum(['true', 'false']).transform((value) => value === 'true');
