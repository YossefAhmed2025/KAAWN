import { z } from 'zod';

/**
 * Credential schemas, plus the field fragments the users module reuses.
 *
 * The fragments are exported rather than duplicated so there is exactly one
 * definition of what a valid password or phone number is: tighten it here and
 * registration, profile updates and password changes all move together.
 */

export const passwordField = z
  .string()
  .min(8, 'Password must be at least 8 characters long')
  .max(128, 'Password must be at most 128 characters long')
  .regex(/[a-z]/, 'Password must contain a lowercase letter')
  .regex(/[A-Z]/, 'Password must contain an uppercase letter')
  .regex(/[0-9]/, 'Password must contain a number');

export const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, 'Email is required')
  .max(180)
  .pipe(z.email('Please provide a valid email address'));

export const fullNameField = z
  .string()
  .trim()
  .min(2, 'Full name must be at least 2 characters long')
  .max(120, 'Full name must be at most 120 characters long');

export const phoneField = z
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
    fullName: fullNameField,
    email: emailField,
    password: passwordField,
    phone: phoneField,
  })
  .strict();

export const loginSchema = z
  .object({
    // Login must not enforce the strength rules - an existing password that
    // predates them still has to be accepted (or rejected as "invalid").
    email: emailField,
    password: z.string().min(1, 'Password is required').max(128),
  })
  .strict();

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
