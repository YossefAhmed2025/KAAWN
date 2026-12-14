/**
 * Who is signed in to Fulfilment.
 *
 * Nothing is kept in localStorage. The session is an httpOnly cookie that
 * JavaScript cannot read, so the server is the only thing that knows whether
 * it is still valid; a cached user would survive logout and expiry and leave
 * the shell showing a signed-in staff member who is not.
 *
 * A plain module-level store with subscribers, rather than a state library:
 * this app has exactly one piece of global state.
 */

import { get, post } from './api'
let state = {
  user: null,
  status: 'unknown',
}
const listeners = new Set()
function publish(next) {
  state = next
  for (const listener of listeners) listener()
}
export const authStore = {
  subscribe(listener) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
  get: () => state,
}
let hydrating = null

/** Asks the API who we are. Shared in-flight, so a remount does not re-ask. */
export function hydrate() {
  if (hydrating) return hydrating
  hydrating = get('/auth/me')
    .then((data) =>
      publish({
        user: data.user,
        status: 'authenticated',
      }),
    )
    .catch(() =>
      publish({
        user: null,
        status: 'anonymous',
      }),
    )
    .finally(() => {
      hydrating = null
    })
  return hydrating
}
export async function signIn(email, password) {
  const data = await post('/auth/login', {
    email,
    password,
  })
  publish({
    user: data.user,
    status: 'authenticated',
  })
  return data.user
}
export async function signOut() {
  try {
    await post('/auth/logout')
  } finally {
    publish({
      user: null,
      status: 'anonymous',
    })
  }
}
