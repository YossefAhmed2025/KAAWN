import { create } from 'zustand'
import { get, post } from '../lib/api'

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

/** The shape both /auth/login and /auth/register answer with. */

let hydrating = null
export const useAuth = create()((set) => ({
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
        const data = await get('/auth/me')
        set({
          user: data.user,
          status: 'authenticated',
        })
      } catch {
        // 401 is the normal answer for a visitor, not a failure worth
        // surfacing. Anything else (server down) also means "not signed in"
        // as far as the UI is concerned.
        set({
          user: null,
          status: 'anonymous',
        })
      } finally {
        hydrating = null
      }
    })()
    return hydrating
  },
  signUp: async (input) => {
    const data = await post('/auth/register', {
      fullName: input.fullName.trim(),
      email: input.email.trim(),
      password: input.password,
      // The API rejects unknown keys and treats '' as "no phone given", so an
      // untouched optional field must not be sent at all.
      ...(input.phone?.trim()
        ? {
            phone: input.phone.trim(),
          }
        : {}),
    })
    set({
      user: data.user,
      status: 'authenticated',
    })
    return data.user
  },
  signIn: async (input) => {
    const data = await post('/auth/login', {
      email: input.email.trim(),
      password: input.password,
    })
    set({
      user: data.user,
      status: 'authenticated',
    })
    return data.user
  },
  signOut: async () => {
    try {
      await post('/auth/logout', {})
    } finally {
      // The cookie is cleared server-side; even if that call failed there is
      // nothing useful left in this tab's idea of a session.
      set({
        user: null,
        status: 'anonymous',
      })
    }
  },
}))

/** Narrow an unknown caught value to the API's error type. */
export const isApiError = (error) => error instanceof Error && error.name === 'ApiError'
