import { useRef } from 'react'

/**
 * Returns a ref that always holds the most recent value passed to the hook. The
 * ref is updated on every render, so `ref.current` is never stale.
 *
 * This is mostly useful to get access to the latest value of some props or state
 * inside an asynchronous callback, instead of that value at the time the callback
 * was created from.
 *
 * @param value The value to keep current.
 * @returns A stable ref object whose `current` always reflects the latest `value`.
 *
 * @example
 * const latestCount = useLatest(count)
 * useEffect(() => {
 *   const id = setInterval(() => console.log(latestCount.current), 1000)
 *   return () => clearInterval(id)
 * }, [])
 */
const useLatest = <T>(value: T): { readonly current: T } => {
  const ref = useRef(value)
  ref.current = value
  return ref
}

export default useLatest
