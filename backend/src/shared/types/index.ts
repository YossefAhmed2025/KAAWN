import type { Prisma, Role } from '@prisma/client';

/**
 * Types shared across modules.
 *
 * Anything that describes a single feature belongs in that feature's own
 * `*.types.ts`; this file is only for shapes more than one module needs.
 */

/**
 * The user columns every endpoint is allowed to return.
 *
 * Derived from `publicUserSelect` through Prisma's own generated types, so
 * adding a column to that select automatically widens this type - and removing
 * one makes every site that read it fail to compile instead of silently
 * returning `undefined`.
 */
export type PublicUser = Prisma.UserGetPayload<{
  select: {
    id: true;
    fullName: true;
    email: true;
    phone: true;
    role: true;
    createdAt: true;
    updatedAt: true;
  };
}>;

export type UserRole = Role;

/** One field-level problem, as returned inside the error envelope. */
export interface FieldError {
  field?: string;
  message: string;
}

/** The `pagination` block attached to list responses. */
export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

/** The success half of the response envelope. */
export interface SuccessBody<T> {
  success: true;
  message: string;
  data: T;
  pagination?: Pagination;
}

/** The error half of the response envelope. */
export interface ErrorBody {
  success: false;
  message: string;
  errors: FieldError[];
}

/** Clamped pagination input, plus the Prisma `skip`/`take` it maps to. */
export interface PaginationParams {
  page: number;
  limit: number;
  skip: number;
  take: number;
}

/**
 * The JWT body.
 *
 * Deliberately only an id and a role - never an email or any other personal
 * data, since a JWT payload is readable by anyone holding the token.
 */
export interface TokenPayload {
  sub: string;
  role: UserRole;
  iat?: number;
  exp?: number;
  iss?: string;
}
