/**
 * The KAWN API, as this platform uses it.
 *
 * Fulfilment is a separate application from the storefront, so it carries its
 * own client rather than importing across workspaces. It is a deliberate
 * subset: this app signs in, reads orders and moves their status. It never
 * touches the catalogue, the cart or a customer's own order list.
 *
 * `credentials: 'include'` is what makes the httpOnly session cookie travel.
 * The cookie is scoped to the API's origin, not to a port of the frontend, so
 * signing in here is independent of being signed in on the public site.
 */

const BASE = (import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api').replace(/\/+$/, '')

export interface ApiFieldError {
  field: string
  message: string
}

export class ApiError extends Error {
  /** 0 when the request never reached the server. */
  readonly status: number
  readonly fields: Record<string, string>

  constructor(status: number, message: string, errors: ApiFieldError[] = []) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fields = {}
    for (const entry of errors) {
      if (entry?.field && !this.fields[entry.field]) this.fields[entry.field] = entry.message
    }
  }
}

export interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
  hasNextPage: boolean
  hasPrevPage: boolean
}

interface Envelope<T> {
  success: boolean
  message?: string
  data?: T
  errors?: ApiFieldError[]
  pagination?: Pagination
}

async function request<T>(path: string, init: RequestInit = {}): Promise<Envelope<T>> {
  let response: Response

  try {
    response = await fetch(`${BASE}${path}`, {
      ...init,
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...init.headers },
    })
  } catch {
    throw new ApiError(0, 'Could not reach the KAWN API. Is the server running on port 5000?')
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

  return body ?? { success: true }
}

export const get = async <T>(path: string) => (await request<T>(path)).data as T

export const post = async <T>(path: string, payload?: unknown) =>
  (await request<T>(path, { method: 'POST', body: payload === undefined ? undefined : JSON.stringify(payload) })).data as T

export const patch = async <T>(path: string, payload: unknown) =>
  (await request<T>(path, { method: 'PATCH', body: JSON.stringify(payload) })).data as T

/** A list endpoint, keeping the pagination block the envelope carries beside `data`. */
export async function getPage<T>(path: string): Promise<{ items: T[]; pagination: Pagination }> {
  const body = await request<T[]>(path)
  const items = body.data ?? []
  return {
    items,
    pagination: body.pagination ?? {
      page: 1,
      limit: items.length,
      total: items.length,
      totalPages: 1,
      hasNextPage: false,
      hasPrevPage: false,
    },
  }
}
