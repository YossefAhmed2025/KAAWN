/**
 * Every endpoint answers with the same JSON envelope so the React client can
 * rely on one shape:
 *
 *   success: { success: true,  message, data, pagination? }
 *   error:   { success: false, message, errors: [] }
 */

/** Sends a successful response. */
export function sendSuccess(res, { message = 'Success', data = null, pagination, status = 200 } = {}) {
  const body = { success: true, message, data };
  if (pagination) body.pagination = pagination;
  return res.status(status).json(body);
}

/** Sends `201 Created`. */
export function sendCreated(res, { message = 'Created successfully', data = null } = {}) {
  return sendSuccess(res, { message, data, status: 201 });
}

/** Sends an error response. Only the global error middleware should call this. */
export function sendError(res, { message = 'Something went wrong', errors = [], status = 500 } = {}) {
  return res.status(status).json({ success: false, message, errors });
}

/**
 * Builds the `pagination` block.
 * @param {{ page: number, limit: number, total: number }} args
 */
export function buildPagination({ page, limit, total }) {
  const totalPages = limit > 0 ? Math.ceil(total / limit) : 0;
  return {
    page,
    limit,
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
}
