import type { PublicUser } from './index.js';

/**
 * Teaches Express about the properties this API hangs off `req`.
 *
 * `user` is optional on the type even on routes behind `authenticate`, because
 * the type cannot know which middleware ran. Handlers that require it should
 * take the request through `AuthedRequest` (see `shared/types/http.ts`), which
 * makes it non-optional, rather than asserting non-null at each use.
 */
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: PublicUser;
    }
  }
}

export {};
