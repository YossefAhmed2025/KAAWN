import { ApiError } from '../utils/ApiError.js';

/**
 * Allows the request through only for users with the ADMIN role.
 * Must be mounted AFTER `authenticate`.
 */
export function requireAdmin(req, _res, next) {
  if (!req.user) {
    return next(ApiError.unauthorized('Authentication required. Please log in.'));
  }
  if (req.user.role !== 'ADMIN') {
    return next(ApiError.forbidden('Administrator privileges are required for this action.'));
  }
  return next();
}

export default requireAdmin;
