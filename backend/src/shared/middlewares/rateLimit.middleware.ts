import rateLimit, { type Options } from 'express-rate-limit';
import type { NextFunction, Request, Response } from 'express';
import { env } from '../../config/env.js';
import { ApiError } from '../utils/ApiError.js';

/**
 * Rate limiters.
 *
 * Limits are relaxed outside production so local development and the API test
 * suite are not throttled mid-run.
 */

const scale = env.isProduction ? 1 : 20;

/** Hands rejections to the central error middleware so the envelope matches. */
function limitHandler(_req: Request, _res: Response, next: NextFunction): void {
  next(ApiError.tooManyRequests('Too many requests. Please slow down and try again shortly.'));
}

const baseOptions: Partial<Options> = {
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: limitHandler,
};

/** Broad protection for the whole API surface. */
export const globalLimiter = rateLimit({
  ...baseOptions,
  windowMs: 60 * 1000,
  limit: 120 * scale,
});

/** Tight limit on credential endpoints to blunt brute-force and stuffing. */
export const authLimiter = rateLimit({
  ...baseOptions,
  windowMs: 15 * 60 * 1000,
  limit: 10 * scale,
  skipSuccessfulRequests: true,
  handler: (_req: Request, _res: Response, next: NextFunction) =>
    next(
      ApiError.tooManyRequests(
        'Too many authentication attempts. Please wait a few minutes and try again.',
      ),
    ),
});

/** Guards checkout so an automated client cannot hammer the order transaction. */
export const checkoutLimiter = rateLimit({
  ...baseOptions,
  windowMs: 10 * 60 * 1000,
  limit: 20 * scale,
});

/** Guards file uploads. */
export const uploadLimiter = rateLimit({
  ...baseOptions,
  windowMs: 10 * 60 * 1000,
  limit: 40 * scale,
});
