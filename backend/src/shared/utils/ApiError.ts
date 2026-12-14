import type { FieldError } from '../types/index.js';

/**
 * An error that is safe to show to the client.
 *
 * Anything thrown that is NOT an ApiError is treated as unexpected by the error
 * middleware and reported as a generic 500, so internal details never leak.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly errors: FieldError[];
  readonly isOperational = true;

  constructor(status: number, message: string, errors: FieldError[] = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
    Error.captureStackTrace?.(this, ApiError);
  }

  static badRequest(message = 'Bad request', errors: FieldError[] = []): ApiError {
    return new ApiError(400, message, errors);
  }

  static unauthorized(message = 'Authentication required', errors: FieldError[] = []): ApiError {
    return new ApiError(401, message, errors);
  }

  static forbidden(
    message = 'You do not have permission to perform this action',
    errors: FieldError[] = [],
  ): ApiError {
    return new ApiError(403, message, errors);
  }

  static notFound(message = 'Resource not found', errors: FieldError[] = []): ApiError {
    return new ApiError(404, message, errors);
  }

  static conflict(message = 'Resource already exists', errors: FieldError[] = []): ApiError {
    return new ApiError(409, message, errors);
  }

  static unprocessable(message = 'Validation failed', errors: FieldError[] = []): ApiError {
    return new ApiError(422, message, errors);
  }

  static tooManyRequests(
    message = 'Too many requests, please try again later',
    errors: FieldError[] = [],
  ): ApiError {
    return new ApiError(429, message, errors);
  }

  static internal(message = 'Internal server error', errors: FieldError[] = []): ApiError {
    return new ApiError(500, message, errors);
  }
}
