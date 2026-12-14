import jwt from 'jsonwebtoken';
import { ZodError } from 'zod';
import type { ErrorRequestHandler, NextFunction, Request, Response } from 'express';
import { Prisma } from '../../config/database.js';
import { env } from '../../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { sendError } from '../utils/apiResponse.js';
import type { FieldError } from '../types/index.js';

/** Catch-all for unmatched routes. Mounted after every router. */
export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}

/**
 * The shapes thrown by libraries that are not `Error` subclasses we can test
 * with `instanceof` - body-parser and multer tag their errors with a string
 * instead. Narrowing through this keeps the handler free of `any`.
 */
interface TaggedError {
  type?: string;
  name?: string;
  code?: string;
  message?: string;
  stack?: string;
}

function asTagged(error: unknown): TaggedError {
  return typeof error === 'object' && error !== null ? (error as TaggedError) : {};
}

/** Maps a Prisma error onto a client-safe ApiError. */
function translatePrismaError(error: unknown): ApiError | null {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    const rawTarget = error.meta?.['target'];
    const target = Array.isArray(rawTarget) ? rawTarget.join(', ') : rawTarget;

    switch (error.code) {
      case 'P2002': // unique constraint violation
        return ApiError.conflict(
          target
            ? `A record with this ${String(target)} already exists.`
            : 'A record with these details already exists.',
          target ? [{ field: String(target), message: 'Already taken' }] : [],
        );
      case 'P2003': // foreign key constraint failed
        return ApiError.badRequest('A referenced record does not exist.');
      case 'P2014':
        return ApiError.badRequest('This change would break a required relation.');
      case 'P2025': {
        // record required but not found
        const cause = error.meta?.['cause'];
        return ApiError.notFound(typeof cause === 'string' ? cause : 'Resource not found.');
      }
      default:
        return ApiError.badRequest(
          'The request could not be completed due to a database constraint.',
        );
    }
  }

  if (error instanceof Prisma.PrismaClientValidationError) {
    return ApiError.badRequest('Invalid data was sent to the database layer.');
  }

  if (
    error instanceof Prisma.PrismaClientInitializationError ||
    error instanceof Prisma.PrismaClientRustPanicError
  ) {
    return new ApiError(503, 'The database is currently unavailable. Please try again shortly.');
  }

  return null;
}

/**
 * Centralized error handler - the single place that turns any thrown value into
 * the `{ success: false, message, errors }` envelope.
 */
export const errorHandler: ErrorRequestHandler = (error, req, res, _next) => {
  // The response already started streaming; nothing left to do but close it.
  if (res.headersSent) {
    res.end();
    return;
  }

  const tagged = asTagged(error);
  let apiError: ApiError | null;

  if (error instanceof ApiError) {
    apiError = error;
  } else if (error instanceof ZodError) {
    apiError = ApiError.unprocessable(
      'Validation failed',
      error.issues.map((issue) => ({
        field: issue.path.length ? issue.path.join('.') : 'body',
        message: issue.message,
      })),
    );
  } else if (error instanceof jwt.JsonWebTokenError) {
    apiError = ApiError.unauthorized('Invalid authentication token.');
  } else if (tagged.type === 'entity.parse.failed' || error instanceof SyntaxError) {
    apiError = ApiError.badRequest('Request body is not valid JSON.');
  } else if (tagged.type === 'entity.too.large') {
    apiError = new ApiError(413, 'Request body is too large.');
  } else if (tagged.name === 'MulterError') {
    const message =
      tagged.code === 'LIMIT_FILE_SIZE'
        ? 'The uploaded file is larger than the allowed size.'
        : `File upload failed: ${tagged.message ?? 'unknown reason'}`;
    apiError = ApiError.badRequest(message);
  } else if (tagged.code === 'CORS_NOT_ALLOWED') {
    apiError = ApiError.forbidden('This origin is not allowed by the API CORS policy.');
  } else {
    apiError = translatePrismaError(error);
  }

  if (!apiError) {
    // Unexpected: log the real error server-side, return something generic.
    console.error('[unhandled error]', {
      method: req.method,
      url: req.originalUrl,
      message: tagged.message,
      stack: tagged.stack,
    });
    apiError = ApiError.internal();
  } else if (apiError.status >= 500) {
    console.error('[server error]', {
      method: req.method,
      url: req.originalUrl,
      message: tagged.message,
    });
  }

  let errors: FieldError[] = apiError.errors ?? [];

  // Stack traces are a development aid only - never shipped to clients.
  if (!env.isProduction && apiError.status >= 500 && tagged.stack) {
    errors = [
      ...errors,
      { field: 'stack', message: tagged.stack.split('\n').slice(0, 5).join('\n') },
    ];
  }

  sendError(res, { message: apiError.message, errors, status: apiError.status });
};
