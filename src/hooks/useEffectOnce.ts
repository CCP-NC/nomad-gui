import { EffectCallback, useEffect } from 'react'

/**
 * React lifecycle hook that runs an effect only once, after the component mounts.
 * The optional cleanup function returned by `effect` runs once on unmount.
 *
 * Equivalent to `useEffect(effect, [])` but communicates intent and silences the
 * exhaustive-deps lint rule in one place.
 *
 * @param effect The effect callback to run on mount. May return a cleanup function.
 *
 * @example
 * useEffectOnce(() => {
 *   console.log('mounted')
 *   return () => console.log('unmounted')
 * })
 */
const useEffectOnce = (effect: EffectCallback) => {

  // eslint-disable-next-line react-compiler/react-compiler
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(effect, [])
}

export default useEffectOnce
