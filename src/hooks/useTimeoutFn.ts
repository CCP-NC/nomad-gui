import {useCallback, useEffect, useRef} from 'react'

export type UseTimeoutFnReturn = [() => boolean | null, () => void, () => void]

/**
 * Calls given function after specified amount of milliseconds.
 *
 * Several thing about it's work:
 * - does not re-render component
 * - automatically cancel timeout on cancel
 * - automatically reset timeout on delay change
 * - reset function call will cancel previous timeout
 * - timeout will NOT be reset on function change. It will be called within the
 *   timeout, you have to reset it on your own when needed
 *
 * @param fn The function to call when the timeout elapses.
 * @param ms The delay in milliseconds. Defaults to `0`. Changing this restarts
 *   the timer.
 * @returns A tuple of `[isReady, clear, set]`:
 *  - `isReady()`: returns `false` while pending, `true` once `fn` has fired, or
 *    `null` if cleared.
 *  - `clear()`: cancels the pending timeout.
 *  - `set()`: (re)starts the timeout.
 *
 * @example
 * const [isReady, cancel, restart] = useTimeoutFn(() => save(), 2000)
 */
export default function useTimeoutFn(
  // eslint-disable-next-line @typescript-eslint/no-unsafe-function-type
  fn: Function,
  ms: number = 0,
): UseTimeoutFnReturn {
  const ready = useRef<boolean | null>(false)
  const timeout = useRef<ReturnType<typeof setTimeout>>()
  const callback = useRef(fn)

  const isReady = useCallback(() => ready.current, [])

  const set = useCallback(() => {
    ready.current = false
    if (timeout.current) clearTimeout(timeout.current)

    timeout.current = setTimeout(() => {
      ready.current = true
      callback.current()
    }, ms)
  }, [ms])

  const clear = useCallback(() => {
    ready.current = null
    if (timeout.current) clearTimeout(timeout.current)
  }, [])

  // update ref when function changes
  useEffect(() => {
    callback.current = fn
  }, [fn])

  // set on mount, clear on unmount
  useEffect(() => {
    set()

    return clear
    // eslint-disable-next-line react-compiler/react-compiler
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ms])

  return [isReady, clear, set]
}
