import jwt from 'jsonwebtoken';
import { ZodError } from 'zod';
import { Prisma } from '../config/database.js';
import { env } from '../config/environment.js';
import { ApiError } from '../utils/ApiError.js';
import { sendError } from '../utils/apiResponse.js';

/** Catch-all for unmatched routes. Mounted after every router. */
export function notFoundHandler(req, _res, next) {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}

/** Maps a Prisma error onto a client-safe ApiError. */
function translatePrismaError(error) {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    const target = Array.isArray(error.meta?.target)
      ? error.meta.target.join(', ')
      : error.meta?.target;

    switch (error.code) {
      case 'P2002': // unique constraint violation
        return ApiError.conflict(
          target
            ? `A record with this ${target} already exists.`
            : 'A record with these details already exists.',
          target ? [{ field: String(target), message: 'Already taken' }] : [],
        );
      case 'P2003': // foreign key constraint failed
        return ApiError.badRequest('A referenced record does not exist.');
      case 'P2014':
        return ApiError.badRequest('This change would break a required relation.');
      case 'P2025': // record required but not found
        return ApiError.notFound(
          typeof error.meta?.cause === 'string' ? error.meta.cause : 'Resource not found.',
        );
      default:
        return ApiError.badRequest('The request could not be completed due to a database constraint.');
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
export function errorHandler(error, req, res, _next) {
  // The response already started streaming; nothing left to do but close it.
  if (res.headersSent) return res.end();

  let apiError;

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
  } else if (error?.type === 'entity.parse.failed' || error instanceof SyntaxError) {
    apiError = ApiError.badRequest('Request body is not valid JSON.');
  } else if (error?.type === 'entity.too.large') {
    apiError = new ApiError(413, 'Request body is too large.');
  } else if (error?.name === 'MulterError') {
    const message =
      error.code === 'LIMIT_FILE_SIZE'
        ? 'The uploaded file is larger than the allowed size.'
        : `File upload failed: ${error.message}`;
    apiError = ApiError.badRequest(message);
  } else if (error?.code === 'CORS_NOT_ALLOWED') {
    apiError = ApiError.forbidden('This origin is not allowed by the API CORS policy.');
  } else {
    apiError = translatePrismaError(error);
  }

  if (!apiError) {
    // Unexpected: log the real error server-side, return something generic.
    console.error('[unhandled error]', {
      method: req.method,
      url: req.originalUrl,
      message: error?.message,
      stack: error?.stack,
    });
    apiError = ApiError.internal();
  } else if (apiError.status >= 500) {
    console.error('[server error]', { method: req.method, url: req.originalUrl, message: error?.message });
  }

  const body = {
    message: apiError.message,
    errors: apiError.errors ?? [],
    status: apiError.status,
  };

  // Stack traces are a development aid only - never shipped to clients.
  if (!env.isProduction && apiError.status >= 500 && error?.stack) {
    body.errors = [...body.errors, { field: 'stack', message: error.stack.split('\n').slice(0, 5).join('\n') }];
  }

  return sendError(res, body);
}
