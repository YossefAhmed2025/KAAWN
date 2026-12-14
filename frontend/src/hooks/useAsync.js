import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ApiError } from '../lib/api'
/**
 * Runs an API read and tracks its three states.
 *
 * Two details that matter more than the hook's size suggests:
 *
 *  - The result is dropped if the component unmounted or `reload()` was called
 *    again while the first request was still out. Without that, switching
 *    pages quickly paints the older, slower response over the newer one.
 *  - `run` is kept in a ref rather than in the dependency list. Callers write
 *    `useAsync(() => getOrder(id), [id])`, which is a new function on every
 *    render; depending on it directly would refetch in a loop.
 */
export function useAsync(run, deps = []) {
  const [state, setState] = useState({
    data: null,
    error: null,
    loading: true,
  })
  const runRef = useRef(run)
  const generation = useRef(0)

  // Layout effects run before the fetch effect below, so the ref is always the
  // current render's closure by the time anything reads it - and updating it
  // here rather than during render keeps the component's render pure.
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
      const message = error instanceof ApiError ? error.message : 'Something went wrong. Please try again.'
      setState({
        data: null,
        error: message,
        loading: false,
      })
    }
  }, [])
  useEffect(() => {
    void reload()
    // The caller's deps decide when to refetch; `reload` itself never changes.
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
