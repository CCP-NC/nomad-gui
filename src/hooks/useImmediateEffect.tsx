import {DependencyList, useCallback, useEffect, useRef} from 'react'
import {usePrevious} from 'react-use'

/**
 * A hook that has the same interface and behavior as `useEffect` but runs the
 * effect "immediately" upon beeing called and within the current render.
 */
export default function useImmediateEffect(
  effect: React.EffectCallback,
  deps: DependencyList,
) {
  let hasChanged = true !== usePrevious(true)
  for (let i = 0; i < deps.length; i++) {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    if (deps[i] !== usePrevious(deps[i])) {
      hasChanged = true
    }
  }

  const effectDestructor = useRef<ReturnType<React.EffectCallback>>()

  if (hasChanged) {
    if (effectDestructor.current) {
      effectDestructor.current()
    }
    effectDestructor.current = effect()
  }

  const unmount = useCallback(() => {
    if (effectDestructor.current) {
      effectDestructor.current()
      effectDestructor.current = undefined
    }
  }, [])

  useEffect(() => {
    return unmount
  }, [unmount])
}
