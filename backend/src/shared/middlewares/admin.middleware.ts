import type { NextFunction, Request, Response } from 'express';
import { ApiError } from '../utils/ApiError.js';

/**
 * Allows the request through only for users with the ADMIN role.
 * Must be mounted AFTER `authenticate`.
 */
export function requireAdmin(req: Request, _res: Response, next: NextFunction): void {
  if (!req.user) {
    next(ApiError.unauthorized('Authentication required. Please log in.'));
    return;
  }
  if (req.user.role !== 'ADMIN') {
    next(ApiError.forbidden('Administrator privileges are required for this action.'));
    return;
  }
  next();
}

export default requireAdmin;
