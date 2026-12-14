import { z } from 'zod';
import { paginationQuery } from '../../shared/validators/common.validator.js';
import { fullNameField, passwordField, phoneField } from '../auth/auth.validator.js';

export const updateProfileSchema = z
  .object({
    // Email and role are deliberately absent: changing an email is an identity
    // change that needs a verification flow, and role changes are admin-only.
    fullName: fullNameField.optional(),
    phone: phoneField,
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one field to update',
  });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Your current password is required').max(128),
    newPassword: passwordField,
  })
  .strict()
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: 'The new password must be different from the current one',
    path: ['newPassword'],
  });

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

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type ListUsersQuery = z.infer<typeof listUsersQuery>;
export type UpdateUserRoleInput = z.infer<typeof updateUserRoleSchema>;
