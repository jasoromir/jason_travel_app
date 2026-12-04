import { useCallback, useState } from 'react'

/**
 * useState that survives leaving the screen and coming back — the day you were
 * browsing, the map frame, the Near filter. Kept in memory for the session.
 */
const mem = new Map<string, unknown>()

export function useUiState<T>(key: string, init: T | (() => T)) {
  const [v, setV] = useState<T>(() =>
    mem.has(key) ? (mem.get(key) as T) : typeof init === 'function' ? (init as () => T)() : init,
  )
  const set = useCallback(
    (x: T | ((prev: T) => T)) =>
      setV((prev) => {
        const next = typeof x === 'function' ? (x as (p: T) => T)(prev) : x
        mem.set(key, next)
        return next
      }),
    [key],
  )
  return [v, set] as const
}
