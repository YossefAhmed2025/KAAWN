import { create } from 'zustand'
import { get, post, type ApiError } from '../lib/api'

/**
 * Who is signed in.
 *
 * Deliberately **not** persisted to localStorage, unlike the cart. The session
 * itself is an httpOnly cookie the browser holds and JavaScript cannot read,
 * so the server is the only thing that actually knows whether it is still
 * valid. A copy of the user kept in localStorage would survive logout,
 * expiry and revocation, and the UI would happily show a signed-in header for
 * an account that no longer has a session. `hydrate()` asks the API instead.
 */

export interface AuthUser {
  id: string
  fullName: string
  email: string
  role: 'USER' | 'ADMIN' | string
  phone?: string | null
}

export interface SignUpInput {
  fullName: string
  email: string
  password: string
  phone?: string
}

export interface SignInInput {
  email: string
  password: string
}

interface AuthState {
  user: AuthUser | null
  /** 'unknown' until the first `/auth/me` answers - the header waits on it. */
  status: 'unknown' | 'authenticated' | 'anonymous'
  hydrate: () => Promise<void>
  signUp: (input: SignUpInput) => Promise<AuthUser>
  signIn: (input: SignInInput) => Promise<AuthUser>
  signOut: () => Promise<void>
}

/** The shape both /auth/login and /auth/register answer with. */
interface SessionPayload {
  user: AuthUser
}

let hydrating: Promise<void> | null = null

export const useAuth = create<AuthState>()((set) => ({
  user: null,
  status: 'unknown',

  /**
   * Ask the server who we are, once.
   *
   * Several components mount at the same time and all of them want the
   * answer, so the in-flight promise is shared rather than firing one
   * `/auth/me` per subscriber.
   */
  hydrate: () => {
    hydrating ??= (async () => {
      try {
        const data = await get<SessionPayload>('/auth/me')
        set({ user: data.user, status: 'authenticated' })
      } catch {
        // 401 is the normal answer for a visitor, not a failure worth
        // surfacing. Anything else (server down) also means "not signed in"
        // as far as the UI is concerned.
        set({ user: null, status: 'anonymous' })
      } finally {
        hydrating = null
      }
    })()
    return hydrating
  },

  signUp: async (input) => {
    const data = await post<SessionPayload>('/auth/register', {
      fullName: input.fullName.trim(),
      email: input.email.trim(),
      password: input.password,
      // The API rejects unknown keys and treats '' as "no phone given", so an
      // untouched optional field must not be sent at all.
      ...(input.phone?.trim() ? { phone: input.phone.trim() } : {}),
    })
    set({ user: data.user, status: 'authenticated' })
    return data.user
  },

  signIn: async (input) => {
    const data = await post<SessionPayload>('/auth/login', {
      email: input.email.trim(),
      password: input.password,
    })
    set({ user: data.user, status: 'authenticated' })
    return data.user
  },

  signOut: async () => {
    try {
      await post<null>('/auth/logout', {})
    } finally {
      // The cookie is cleared server-side; even if that call failed there is
      // nothing useful left in this tab's idea of a session.
      set({ user: null, status: 'anonymous' })
    }
  },
}))

/** Narrow an unknown caught value to the API's error type. */
export const isApiError = (error: unknown): error is ApiError =>
  error instanceof Error && error.name === 'ApiError'
