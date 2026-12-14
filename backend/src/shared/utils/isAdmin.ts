import type { PublicUser } from '../types/index.js';

/**
 * True only when the request carries an authenticated ADMIN.
 *
 * Used by endpoints that are public but widen their result for staff - a
 * category list that includes hidden rows, a product that is still a draft.
 * Taking only the `user` slice rather than a whole `Request` means every
 * request alias in `shared/types/http.ts` satisfies it without a cast.
 */
export function isAdmin(req: { user?: PublicUser }): boolean {
  return req.user?.role === 'ADMIN';
}
