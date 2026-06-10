import { useCallback, useEffect, useRef } from 'react'

/**
 * Returns a getter that reports whether the component is currently mounted.
 *
 * Call the getter before performing state updates in async callbacks to avoid
 * updating state on an unmounted component.
 *
 * @returns A stable function that returns `true` while mounted and `false` after
 *   unmount.
 *
 * @example
 * const isMounted = useMountedState()
 * useEffect(() => {
 *   fetchData().then((data) => {
 *     if (isMounted()) setData(data)
 *   })
 * }, [])
 */
export default function useMountedState(): () => boolean {
  const mountedRef = useRef<boolean>(false)
  const get = useCallback(() => mountedRef.current, [])

  useEffect(() => {
    mountedRef.current = true

    return () => {
      mountedRef.current = false
    }
  }, [])

  return get
}
