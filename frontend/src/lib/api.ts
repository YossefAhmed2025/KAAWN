/**
 * The one place the frontend talks to the KAWN API.
 *
 * Two things every call here needs and a bare `fetch` does not give you:
 *
 *  1. **`credentials: 'include'`.** Authentication is an httpOnly cookie that
 *     JavaScript deliberately cannot read, so the browser only sends it back
 *     when the request asks for it. Without this flag every authenticated
 *     request looks anonymous and the session appears to vanish on reload.
 *
 *  2. **One error type.** The API answers failures with
 *     `{ success, message, errors: [{ field, message }] }`. Turning that into
 *     a thrown `ApiError` once means no form has to know the envelope, and a
 *     network failure - where there is no envelope at all - arrives looking
 *     like every other error rather than as a raw `TypeError`.
 */

/**
 * Where the API lives.
 *
 * Overridable per environment, because the dev server and a deployment do not
 * share an origin. It is a URL, not a secret: nothing here belongs in a
 * variable the bundler would be wrong to inline.
 */
const BASE = (import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api').replace(/\/+$/, '')

export interface ApiFieldError {
  field: string
  message: string
}

export class ApiError extends Error {
  /** 0 when the request never reached the server. */
  readonly status: number
  /** Field name → first message, ready to hang off an input. */
  readonly fields: Record<string, string>

  constructor(status: number, message: string, errors: ApiFieldError[] = []) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fields = {}
    for (const entry of errors) {
      // First message per field wins: zod can report several rules against one
      // input and a form shows one line under it.
      if (entry?.field && !this.fields[entry.field]) this.fields[entry.field] = entry.message
    }
  }
}

interface Envelope<T> {
  success: boolean
  message?: string
  data?: T
  errors?: ApiFieldError[]
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response

  try {
    response = await fetch(`${BASE}${path}`, {
      ...init,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...init.headers,
      },
    })
  } catch {
    /*
     * Thrown before any HTTP status exists: the API is down, the port is
     * wrong, or CORS rejected the request. Status 0 is the signal that there
     * is nothing from the server to show the user.
     */
    throw new ApiError(0, 'Could not reach the KAWN server. Check your connection and try again.')
  }

  let body: Envelope<T> | null = null
  try {
    body = (await response.json()) as Envelope<T>
  } catch {
    body = null
  }

  if (!response.ok || body?.success === false) {
    throw new ApiError(
      response.status,
      body?.message ?? 'Something went wrong. Please try again.',
      body?.errors ?? [],
    )
  }

  return body?.data as T
}

export const post = <T>(path: string, payload: unknown) =>
  api<T>(path, { method: 'POST', body: JSON.stringify(payload) })

export const get = <T>(path: string) => api<T>(path, { method: 'GET' })

export const patch = <T>(path: string, payload: unknown) =>
  api<T>(path, { method: 'PATCH', body: JSON.stringify(payload) })

export const del = <T>(path: string) => api<T>(path, { method: 'DELETE' })

/** The `pagination` block list endpoints send beside their `data`. */
export interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
  hasNextPage: boolean
  hasPrevPage: boolean
}

/**
 * A list endpoint, with its pagination kept.
 *
 * `api()` unwraps to `data` because that is all but a handful of callers want.
 * A table with pages needs the block next to it, so this one reads the
 * envelope itself rather than making every list re-implement the unwrapping.
 */
export async function getPage<T>(path: string): Promise<{ items: T[]; pagination: Pagination }> {
  let response: Response

  try {
    response = await fetch(`${BASE}${path}`, {
      method: 'GET',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
    })
  } catch {
    throw new ApiError(0, 'Could not reach the KAWN server. Check your connection and try again.')
  }

  let body: (Envelope<T[]> & { pagination?: Pagination }) | null = null
  try {
    body = (await response.json()) as Envelope<T[]> & { pagination?: Pagination }
  } catch {
    body = null
  }

  if (!response.ok || body?.success === false) {
    throw new ApiError(
      response.status,
      body?.message ?? 'Something went wrong. Please try again.',
      body?.errors ?? [],
    )
  }

  const items = body?.data ?? []
  return {
    items,
    pagination: body?.pagination ?? {
      page: 1,
      limit: items.length,
      total: items.length,
      totalPages: 1,
      hasNextPage: false,
      hasPrevPage: false,
    },
  }
}
