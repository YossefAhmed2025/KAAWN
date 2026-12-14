import * as userService from './users.service.js';
import { asyncHandler } from '../../shared/utils/asyncHandler.js';
import { buildPagination, sendSuccess } from '../../shared/utils/apiResponse.js';
import { serializeDecimals } from '../../shared/utils/helpers.js';
import { clearTokenCookie } from '../../shared/utils/token.js';
import type { AuthedRequest } from '../../shared/types/http.js';
import type { IdParam } from '../../shared/validators/common.validator.js';
import type {
  ChangePasswordInput,
  ListUsersQuery,
  UpdateProfileInput,
  UpdateUserRoleInput,
} from './users.validator.js';

/** GET /api/users/profile */
export const getProfile = asyncHandler<AuthedRequest>(async (req, res) => {
  const user = await userService.getUserById(req.user.id);
  return sendSuccess(res, {
    message: 'Profile retrieved successfully',
    data: { user: serializeDecimals(user) },
  });
});

/** PATCH /api/users/profile */
export const updateProfile = asyncHandler<AuthedRequest<UpdateProfileInput>>(async (req, res) => {
  const user = await userService.updateProfile(req.user.id, req.body);
  return sendSuccess(res, {
    message: 'Profile updated successfully',
    data: { user: serializeDecimals(user) },
  });
});

/**
 * PATCH /api/users/change-password
 *
 * The session cookie is cleared afterwards: changing a password should end the
 * current session and force a fresh login.
 */
export const changePassword = asyncHandler<AuthedRequest<ChangePasswordInput>>(
  async (req, res) => {
    await userService.changePassword(req.user.id, req.body);
    clearTokenCookie(res);

    return sendSuccess(res, {
      message: 'Password changed successfully. Please log in again.',
      data: { reauthenticationRequired: true },
    });
  },
);

/** GET /api/admin/users */
export const listUsers = asyncHandler<AuthedRequest<unknown, ListUsersQuery>>(async (req, res) => {
  const { users, total, page, limit } = await userService.listUsers(req.query);

  return sendSuccess(res, {
    message: 'Users retrieved successfully',
    data: serializeDecimals(
      users.map(({ _count, ...user }) => ({ ...user, orderCount: _count?.orders ?? 0 })),
    ),
    pagination: buildPagination({ page, limit, total }),
  });
});

/** PATCH /api/admin/users/:id/role */
export const updateUserRole = asyncHandler<
  AuthedRequest<UpdateUserRoleInput, unknown, IdParam>
>(async (req, res) => {
  const user = await userService.updateUserRole(req.user.id, req.params.id, req.body.role);
  return sendSuccess(res, {
    message: 'User role updated successfully',
    data: { user: serializeDecimals(user) },
  });
});
