import { useRef } from 'react'
import useEffectOnce from './useEffectOnce'

/**
 * React lifecycle hook that calls a function when the component will unmount.
 * Use useLifecycles if you need both a mount and unmount function.
 *
 * @param fn The function to call on unmount.
 *
 * @example
 * useUnmount(() => {
 *   subscription.unsubscribe()
 * })
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const useUnmount = (fn: () => any): void => {
  const fnRef = useRef(fn)

  // update the ref each render so if it change the newest callback will be invoked
  fnRef.current = fn

  useEffectOnce(() => () => fnRef.current())
}

export default useUnmount
