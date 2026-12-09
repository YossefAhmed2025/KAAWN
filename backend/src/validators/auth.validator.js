import { z } from 'zod';

const password = z
  .string()
  .min(8, 'Password must be at least 8 characters long')
  .max(128, 'Password must be at most 128 characters long')
  .regex(/[a-z]/, 'Password must contain a lowercase letter')
  .regex(/[A-Z]/, 'Password must contain an uppercase letter')
  .regex(/[0-9]/, 'Password must contain a number');

const email = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, 'Email is required')
  .max(180)
  .pipe(z.email('Please provide a valid email address'));

const fullName = z
  .string()
  .trim()
  .min(2, 'Full name must be at least 2 characters long')
  .max(120, 'Full name must be at most 120 characters long');

const phone = z
  .union([
    z.literal(''),
    z
      .string()
      .trim()
      .min(6, 'Phone number is too short')
      .max(30, 'Phone number is too long')
      .regex(/^\+?[0-9\s()-]+$/, 'Phone number contains invalid characters'),
  ])
  .transform((value) => (value === '' ? null : value))
  .nullish();

export const registerSchema = z
  .object({
    fullName,
    email,
    password,
    phone,
  })
  .strict();

export const loginSchema = z
  .object({
    // Login must not enforce the strength rules - an existing password that
    // predates them still has to be accepted (or rejected as "invalid").
    email,
    password: z.string().min(1, 'Password is required').max(128),
  })
  .strict();

export const updateProfileSchema = z
  .object({
    fullName: fullName.optional(),
    phone,
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one field to update',
  });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Your current password is required').max(128),
    newPassword: password,
  })
  .strict()
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: 'The new password must be different from the current one',
    path: ['newPassword'],
  });
