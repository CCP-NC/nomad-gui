import { Dispatch, SetStateAction, useCallback, useRef, useState } from 'react'

import useUnmount from './useUnmount'

/**
 * React state hook that only updates state in the callback of requestAnimationFrame.
 * 
 * Like `useState`, but state updates are deferred to the next animation frame
 * via `requestAnimationFrame`. Rapid successive updates within a single frame are
 * coalesced — only the last one is applied — which avoids excess re-renders for
 * high-frequency events such as scroll, resize, or mouse move.
 *
 * Any pending frame is cancelled on unmount.
 *
 * @param initialState The initial state value, or a lazy initializer function.
 * @returns A `[state, setState]` tuple matching the `useState` signature, where
 *   `setState` schedules the update on the next animation frame.
 *
 * @example
 * const [pos, setPos] = useRafState({ x: 0, y: 0 })
 * // setPos called many times per frame only triggers one render
 */
const useRafState = <S>(initialState: S | (() => S)): [S, Dispatch<SetStateAction<S>>] => {
  const frame = useRef(0)
  const [state, setState] = useState(initialState)

  const setRafState = useCallback((value: S | ((prevState: S) => S)) => {
    cancelAnimationFrame(frame.current)

    frame.current = requestAnimationFrame(() => {
      setState(value)
    })
  }, [])

  useUnmount(() => {
    cancelAnimationFrame(frame.current)
  })

  return [state, setRafState]
}

export default useRafState
