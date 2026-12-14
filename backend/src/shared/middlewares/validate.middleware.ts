import type { NextFunction, Request, RequestHandler, Response } from 'express';
import type { ZodType } from 'zod';
import { ApiError } from '../utils/ApiError.js';
import type { FieldError } from '../types/index.js';

export interface ValidationSchemas {
  body?: ZodType;
  query?: ZodType;
  params?: ZodType;
}

const PARTS = ['params', 'query', 'body'] as const;
type Part = (typeof PARTS)[number];

/**
 * Builds a middleware that validates `req.body`, `req.query` and `req.params`
 * against Zod schemas, then REPLACES each part with the parsed output.
 *
 * Replacing is the point: downstream controllers receive coerced, trimmed,
 * default-filled values and can never read an unvalidated field. It is also
 * what makes `TypedRequest<Body, Query, Params>` honest - the types a
 * controller declares describe the parsed data, not the raw request.
 *
 * In Express 5 `req.query` is a getter, so the parsed query is installed with
 * `Object.defineProperty` rather than plain assignment.
 */
export function validate(schemas: ValidationSchemas = {}): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction) => {
    const errors: FieldError[] = [];

    for (const part of PARTS) {
      const schema = schemas[part];
      if (!schema) continue;

      const result = schema.safeParse(req[part] ?? {});

      if (!result.success) {
        for (const issue of result.error.issues) {
          errors.push({
            field: issue.path.length ? issue.path.join('.') : part,
            message: issue.message,
          });
        }
        continue;
      }

      assignPart(req, part, result.data);
    }

    if (errors.length) {
      next(ApiError.unprocessable('Validation failed', errors));
      return;
    }
    next();
  };
}

/** Writes a parsed part back onto the request, working around Express 5's getter. */
function assignPart(req: Request, part: Part, value: unknown): void {
  if (part === 'query') {
    Object.defineProperty(req, 'query', {
      value,
      writable: true,
      configurable: true,
      enumerable: true,
    });
    return;
  }
  // `body` and `params` are plain properties on the request.
  (req as unknown as Record<Part, unknown>)[part] = value;
}

export default validate;
