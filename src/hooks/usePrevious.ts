import { useEffect, useRef } from 'react'

/**
 * React state hook that returns the previous state.
 *
 * @param state The current value to track across renders.
 * @returns The value from the previous render, or `undefined` on first render.
 *
 * @example
 * const prevCount = usePrevious(count)
 * // prevCount holds the count from the last render
 */
export default function usePrevious<T>(state: T): T | undefined {
  const ref = useRef<T>()

  useEffect(() => {
    ref.current = state
  })

  return ref.current
}
