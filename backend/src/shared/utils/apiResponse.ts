import type { Response } from 'express';
import type { ErrorBody, FieldError, Pagination, SuccessBody } from '../types/index.js';

/**
 * Every endpoint answers with the same JSON envelope so the React client can
 * rely on one shape:
 *
 *   success: { success: true,  message, data, pagination? }
 *   error:   { success: false, message, errors: [] }
 */

interface SuccessArgs<T> {
  message?: string;
  data?: T;
  pagination?: Pagination;
  status?: number;
}

/** Sends a successful response. */
export function sendSuccess<T>(
  res: Response,
  { message = 'Success', data, pagination, status = 200 }: SuccessArgs<T> = {},
): Response {
  const body: SuccessBody<T | null> = {
    success: true,
    message,
    data: data ?? null,
  };
  if (pagination) body.pagination = pagination;
  return res.status(status).json(body);
}

/** Sends `201 Created`. */
export function sendCreated<T>(
  res: Response,
  { message = 'Created successfully', data }: Omit<SuccessArgs<T>, 'status'> = {},
): Response {
  return sendSuccess(res, { message, data, status: 201 });
}

interface ErrorArgs {
  message?: string;
  errors?: FieldError[];
  status?: number;
}

/** Sends an error response. Only the global error middleware should call this. */
export function sendError(
  res: Response,
  { message = 'Something went wrong', errors = [], status = 500 }: ErrorArgs = {},
): Response {
  const body: ErrorBody = { success: false, message, errors };
  return res.status(status).json(body);
}

/** Builds the `pagination` block. */
export function buildPagination({
  page,
  limit,
  total,
}: {
  page: number;
  limit: number;
  total: number;
}): Pagination {
  const totalPages = limit > 0 ? Math.ceil(total / limit) : 0;
  return {
    page,
    limit,
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
}
