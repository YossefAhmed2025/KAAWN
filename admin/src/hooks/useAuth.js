import { useSyncExternalStore } from 'react'
import { authStore } from '../lib/auth'

/** Subscribes a component to the signed-in staff member. */
export function useAuth() {
  return useSyncExternalStore(authStore.subscribe, authStore.get, authStore.get)
}
