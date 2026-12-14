import type { NextFunction, Request, RequestHandler, Response } from 'express';

/**
 * Wraps an async route handler so a rejected promise is forwarded to the
 * Express error middleware instead of becoming an unhandled rejection.
 *
 * The generic is what lets a controller declare a narrower request - a
 * `TypedRequest<CreateOrderBody>` or an `AuthedRequest` - and still mount
 * cleanly on a router.
 *
 * `Req` is deliberately unconstrained rather than `Req extends Request`. Those
 * narrower aliases replace `body`, `query` and `params` with the Zod output
 * types, and `AuthedRequest` makes `user` non-optional, so none of them are
 * assignable to Express's own `Request` - a constraint would reject exactly the
 * types this exists to support. The single cast below is the one place that
 * bridge is made, so no controller needs a cast of its own, and it is sound as
 * long as the route mounts `validate()` and `authenticate` ahead of the
 * handler, which is what those aliases document.
 */
export function asyncHandler<Req = Request>(
  handler: (req: Req, res: Response, next: NextFunction) => Promise<unknown>,
): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(handler(req as unknown as Req, res, next)).catch(next);
  };
}

export default asyncHandler;
