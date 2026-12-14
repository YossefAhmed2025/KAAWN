import * as authService from './auth.service.js';
import { asyncHandler } from '../../shared/utils/asyncHandler.js';
import { sendCreated, sendSuccess } from '../../shared/utils/apiResponse.js';
import { clearTokenCookie, setTokenCookie } from '../../shared/utils/token.js';
import { serializeDecimals } from '../../shared/utils/helpers.js';
import type { AuthedRequest, TypedRequest } from '../../shared/types/http.js';
import type { LoginInput, RegisterInput } from './auth.validator.js';

/**
 * POST /api/auth/register
 * Creates a USER account and signs the caller in immediately.
 */
export const register = asyncHandler<TypedRequest<RegisterInput>>(async (req, res) => {
  const { user, token } = await authService.registerUser(req.body);

  setTokenCookie(res, token);

  return sendCreated(res, {
    message: 'Account created successfully',
    // The token is also returned in the body so non-browser clients (Postman,
    // mobile) can use the Bearer header. Browsers should ignore it and rely on
    // the httpOnly cookie, which JavaScript cannot read.
    data: { user: serializeDecimals(user), token },
  });
});

/**
 * POST /api/auth/login
 */
export const login = asyncHandler<TypedRequest<LoginInput>>(async (req, res) => {
  const { user, token } = await authService.loginUser(req.body);

  setTokenCookie(res, token);

  return sendSuccess(res, {
    message: 'Logged in successfully',
    data: { user: serializeDecimals(user), token },
  });
});

/**
 * POST /api/auth/logout
 * Clears the cookie. Always succeeds, even without a valid session, so the
 * client can safely "log out" an already-expired session.
 */
export const logout = asyncHandler(async (_req, res) => {
  clearTokenCookie(res);
  return sendSuccess(res, { message: 'Logged out successfully', data: null });
});

/**
 * GET /api/auth/me
 * The `authenticate` middleware already loaded a fresh copy of the user.
 */
export const getMe = asyncHandler<AuthedRequest>(async (req, res) =>
  sendSuccess(res, {
    message: 'Current user retrieved successfully',
    data: { user: serializeDecimals(req.user) },
  }),
);
