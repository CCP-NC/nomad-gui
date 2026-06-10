import { DependencyList, useEffect } from 'react'
import useTimeoutFn from './useTimeoutFn'

export type UseDebounceReturn = [() => boolean | null, () => void]

/**
 * React hook that delays invoking a function until after wait milliseconds have
 * elapsed since the last time the debounced function was invoked.
 *
 * The third argument is the array of values that the debounce depends on, in the
 * same manner as useEffect. The debounce timeout will start when one of the values
 * changes.
 *
 * @param fn The function to call after the debounce delay elapses.
 * @param ms The debounce delay in milliseconds. Defaults to `0`.
 * @param deps Dependency list; changing any of these restarts the timer.
 * @returns A tuple of `[isReady, cancel]`:
 *  - `isReady()`: returns `false` while pending, `true` after `fn` has run, or
 *    `null` if the timeout was cancelled.
 *  - `cancel()`: cancels the pending call.
 *
 * @example
 * const [isReady, cancel] = useDebounce(
 *   () => fetchResults(query),
 *   500,
 *   [query],
 * )
 */
export default function useDebounce(
  // eslint-disable-next-line @typescript-eslint/no-unsafe-function-type
  fn: Function,
  ms: number = 0,
  deps: DependencyList = []
): UseDebounceReturn {
  const [isReady, cancel, reset] = useTimeoutFn(fn, ms)

  // eslint-disable-next-line react-compiler/react-compiler
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(reset, deps)

  return [isReady, cancel]
}
