import { ApiError } from '../utils/ApiError.js'
const PARTS = ['params', 'query', 'body']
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
export function validate(schemas = {}) {
  return (req, _res, next) => {
    const errors = []
    for (const part of PARTS) {
      const schema = schemas[part]
      if (!schema) continue
      const result = schema.safeParse(req[part] ?? {})
      if (!result.success) {
        for (const issue of result.error.issues) {
          errors.push({
            field: issue.path.length ? issue.path.join('.') : part,
            message: issue.message,
          })
        }
        continue
      }
      assignPart(req, part, result.data)
    }
    if (errors.length) {
      next(ApiError.unprocessable('Validation failed', errors))
      return
    }
    next()
  }
}

/** Writes a parsed part back onto the request, working around Express 5's getter. */
function assignPart(req, part, value) {
  if (part === 'query') {
    Object.defineProperty(req, 'query', {
      value,
      writable: true,
      configurable: true,
      enumerable: true,
    })
    return
  }
  // `body` and `params` are plain properties on the request.
  req[part] = value
}
export default validate
