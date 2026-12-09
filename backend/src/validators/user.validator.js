import { z } from 'zod';
import { paginationQuery } from './common.validator.js';

export const listUsersQuery = z
  .object({
    ...paginationQuery,
    limit: z.coerce.number().int().positive().max(100).default(20),
    search: z.string().trim().max(160).optional(),
    role: z.enum(['USER', 'ADMIN']).optional(),
    sort: z.enum(['newest', 'oldest', 'name_asc', 'name_desc']).default('newest'),
  })
  .strip();

export const updateUserRoleSchema = z
  .object({
    role: z.enum(['USER', 'ADMIN']),
  })
  .strict();
