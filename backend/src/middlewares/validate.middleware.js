import { ApiError } from '../utils/ApiError.js';

/**
 * Builds a middleware that validates `req.body`, `req.query` and `req.params`
 * against Zod schemas, then REPLACES each part with the parsed output.
 *
 * Replacing is the point: downstream controllers receive coerced, trimmed,
 * default-filled values and can never read an unvalidated field.
 *
 * In Express 5 `req.query` is a getter, so the parsed query is assigned with
 * `Object.defineProperty` rather than plain assignment.
 *
 * @param {{ body?: import('zod').ZodType, query?: import('zod').ZodType, params?: import('zod').ZodType }} schemas
 */
export function validate(schemas = {}) {
  return (req, _res, next) => {
    const errors = [];

    for (const part of ['params', 'query', 'body']) {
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

      if (part === 'query') {
        Object.defineProperty(req, 'query', {
          value: result.data,
          writable: true,
          configurable: true,
          enumerable: true,
        });
      } else {
        req[part] = result.data;
      }
    }

    if (errors.length) {
      return next(ApiError.unprocessable('Validation failed', errors));
    }
    return next();
  };
}

export default validate;
