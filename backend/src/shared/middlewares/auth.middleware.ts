import jwt from 'jsonwebtoken';
import type { Request } from 'express';
import { prisma } from '../../config/database.js';
import { env } from '../../config/env.js';
import { verifyToken } from '../utils/token.js';
import { publicUserSelect } from '../utils/helpers.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * Reads the access token from the httpOnly cookie first, then falls back to an
 * `Authorization: Bearer <token>` header for non-browser clients (Postman, the
 * test suite, mobile apps).
 */
function extractToken(req: Request): string | null {
  const cookieToken = req.cookies?.[env.jwt.cookieName] as string | undefined;
  if (cookieToken) return cookieToken;

  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) return header.slice(7).trim();

  return null;
}

/**
 * Requires a valid token and loads the user onto `req.user`.
 *
 * The user is re-read from the database on every request so a deleted account
 * or a role change takes effect immediately rather than when the token expires.
 */
export const authenticate = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) throw ApiError.unauthorized('Authentication required. Please log in.');

  let payload;
  try {
    payload = verifyToken(token);
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw ApiError.unauthorized('Your session has expired. Please log in again.');
    }
    throw ApiError.unauthorized('Invalid authentication token.');
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: publicUserSelect,
  });

  if (!user) throw ApiError.unauthorized('The account for this session no longer exists.');

  req.user = user;
  return next();
});

/**
 * Loads the user when a token is present but never rejects the request.
 * Used by public endpoints that behave slightly differently for admins.
 */
export const optionalAuthenticate = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) return next();

  try {
    const payload = verifyToken(token);
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: publicUserSelect,
    });
    req.user = user ?? undefined;
  } catch {
    req.user = undefined; // an invalid token is simply ignored here
  }

  return next();
});
