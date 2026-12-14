import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ApiError } from '../lib/api'
/**
 * Runs an API read and tracks its three states.
 *
 * A result is discarded if a newer run started while it was in flight, so
 * clicking through filters quickly cannot paint the slower, older response
 * over the newer one.
 */
export function useAsync(run, deps = []) {
  const [state, setState] = useState({
    data: null,
    error: null,
    loading: true,
  })
  const runRef = useRef(run)
  const generation = useRef(0)

  // Updated in a layout effect, which runs before the fetch effect below, so
  // the ref is current without mutating anything during render.
  useLayoutEffect(() => {
    runRef.current = run
  })
  const reload = useCallback(async () => {
    const ticket = ++generation.current
    setState((s) => ({
      ...s,
      loading: true,
      error: null,
    }))
    try {
      const data = await runRef.current()
      if (ticket === generation.current)
        setState({
          data,
          error: null,
          loading: false,
        })
    } catch (error) {
      if (ticket !== generation.current) return
      const message = error instanceof ApiError ? error.message : 'Something went wrong.'
      setState({
        data: null,
        error: message,
        loading: false,
      })
    }
  }, [])
  useEffect(() => {
    void reload()
    return () => {
      generation.current += 1
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return {
    ...state,
    reload,
    setData: (data) =>
      setState({
        data,
        error: null,
        loading: false,
      }),
  }
}

/** Re-runs a loader on an interval, pausing while the tab is in the background. */
export function usePoll(reload, ms = 30_000, enabled = true) {
  useEffect(() => {
    if (!enabled) return
    const id = window.setInterval(() => {
      if (!document.hidden) reload()
    }, ms)
    return () => window.clearInterval(id)
  }, [reload, ms, enabled])
}
