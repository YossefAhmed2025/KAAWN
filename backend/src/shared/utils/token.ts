import jwt, { type SignOptions } from 'jsonwebtoken';
import type { CookieOptions, Response } from 'express';
import { env } from '../../config/env.js';
import type { TokenPayload, UserRole } from '../types/index.js';

/**
 * Signs a JWT access token.
 *
 * The payload deliberately carries only the user id and role - never the email
 * or any personal data, since a JWT body is readable by anyone holding it.
 */
export function generateToken(user: { id: string; role: UserRole }): string {
  return jwt.sign({ sub: user.id, role: user.role }, env.jwt.secret, {
    expiresIn: env.jwt.expiresIn,
    issuer: 'kawn-api',
  } as SignOptions);
}

/**
 * Verifies a JWT and returns its payload.
 * @throws {jwt.JsonWebTokenError} when the token is invalid or expired
 */
export function verifyToken(token: string): TokenPayload {
  return jwt.verify(token, env.jwt.secret, { issuer: 'kawn-api' }) as TokenPayload;
}

/** Cookie options for the access-token cookie. */
export function cookieOptions(): CookieOptions {
  return {
    httpOnly: true, // not readable from JavaScript -> blunts XSS token theft
    secure: env.isProduction, // HTTPS only in production
    sameSite: env.isProduction ? 'none' : 'lax', // 'none' allows a cross-site SPA
    path: '/',
    maxAge: expiresInToMs(env.jwt.expiresIn),
  };
}

/** Writes the access token into an httpOnly cookie. */
export function setTokenCookie(res: Response, token: string): void {
  res.cookie(env.jwt.cookieName, token, cookieOptions());
}

/** Clears the access-token cookie on logout. */
export function clearTokenCookie(res: Response): void {
  const { maxAge: _maxAge, ...options } = cookieOptions();
  res.clearCookie(env.jwt.cookieName, options);
}

/** Converts a `jsonwebtoken` duration string such as `1d` / `15m` to milliseconds. */
export function expiresInToMs(expiresIn: string | number): number {
  if (typeof expiresIn === 'number') return expiresIn * 1000;

  const match = /^(\d+)\s*([smhdw]?)$/i.exec(String(expiresIn).trim());
  if (!match?.[1]) return 24 * 60 * 60 * 1000;

  const amount = Number(match[1]);
  const unit = (match[2] || 's').toLowerCase();
  const factors: Record<string, number> = {
    s: 1e3,
    m: 60e3,
    h: 3600e3,
    d: 86400e3,
    w: 604800e3,
  };
  return amount * (factors[unit] ?? 1e3);
}
