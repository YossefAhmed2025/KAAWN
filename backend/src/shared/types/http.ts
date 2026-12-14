import type { NextFunction, Request, RequestHandler, Response } from 'express';
import type { PublicUser } from './index.js';

/**
 * Request shapes for handlers.
 *
 * `validate()` parses `req.body`, `req.query` and `req.params` and REPLACES
 * each one with the schema's output, so by the time a controller runs those
 * three are no longer the loose `any`-ish values Express declares. These
 * aliases let a controller state what it actually receives, which is what makes
 * the Zod schemas pay for themselves: change a schema and every controller
 * reading a field it dropped stops compiling.
 *
 * `unknown` is the default rather than `never` so a handler can name only the
 * parts it cares about - `TypedRequest<CreateOrderBody>` leaves query and
 * params alone.
 */
export type TypedRequest<Body = unknown, Query = unknown, Params = unknown> = Omit<
  Request,
  'body' | 'query' | 'params'
> & {
  body: Body;
  query: Query;
  params: Params;
};

/**
 * A request that has already passed through `authenticate`.
 *
 * `user` is non-optional here, so handlers behind the guard read `req.user.id`
 * directly instead of asserting it is present at every use.
 */
export type AuthedRequest<Body = unknown, Query = unknown, Params = unknown> = TypedRequest<
  Body,
  Query,
  Params
> & {
  user: PublicUser;
};

/**
 * An async Express handler, before `asyncHandler` wraps it.
 *
 * `Req` is unconstrained for the same reason it is on `asyncHandler`: the
 * aliases above are not assignable to Express's own `Request`, since they
 * replace `body`/`query`/`params` and tighten `user`.
 */
export type AsyncHandler<Req = Request> = (
  req: Req,
  res: Response,
  next: NextFunction,
) => Promise<unknown>;

/** What `asyncHandler` hands back: something Express will accept on a router. */
export type WrappedHandler = RequestHandler;
