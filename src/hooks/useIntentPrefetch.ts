import {useCallback, useEffect, useRef} from 'react'

/**
 * Delay before a hover or focus counts as navigation intent. Long enough to
 * ignore a pointer sweeping across a list, short enough to stay ahead of the
 * click.
 */
export const INTENT_PREFETCH_DELAY = 150

type Timer = ReturnType<typeof setTimeout>

export type IntentPrefetch = {
  /** Schedules the prefetch for `key` unless one is already pending. */
  startPrefetch: (key?: string) => void
  /** Cancels a pending prefetch for `key`, e.g. when the pointer leaves. */
  cancelPrefetch: (key?: string) => void
}

/**
 * Runs `prefetch` once the user has shown intent to navigate to the target
 * identified by `key`. Pending prefetches are cancelled when intent ends, when
 * `prefetch` changes (the target changed) and on unmount.
 *
 * `prefetch` should be memoized and fetch in the background (`noLoading`) so
 * the global progress bar does not react to pointer movement. Failures are
 * ignored: they surface again when the user actually navigates.
 */
export default function useIntentPrefetch(
  prefetch: (key: string) => Promise<unknown>,
  delay: number = INTENT_PREFETCH_DELAY,
): IntentPrefetch {
  const timers = useRef(new Map<string, Timer>())

  const cancelPrefetch = useCallback((key?: string) => {
    if (!key) return
    const timer = timers.current.get(key)
    if (timer === undefined) return

    clearTimeout(timer)
    timers.current.delete(key)
  }, [])

  const startPrefetch = useCallback(
    (key?: string) => {
      if (!key || timers.current.has(key)) return

      const timer = setTimeout(() => {
        timers.current.delete(key)
        prefetch(key).catch(() => {
          // Prefetch failures are reported when the user navigates.
        })
      }, delay)
      timers.current.set(key, timer)
    },
    [prefetch, delay],
  )

  useEffect(() => {
    const pending = timers.current
    return () => {
      for (const timer of pending.values()) {
        clearTimeout(timer)
      }
      pending.clear()
    }
  }, [prefetch])

  return {startPrefetch, cancelPrefetch}
}
