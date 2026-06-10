import { RefObject, useEffect } from 'react'

import useRafState from './useRafState'
import { off, on } from './utils'

export interface State {
  x: number
  y: number
}

/**
 * React sensor hook that re-renders when the scroll position in a DOM
 * element changes.
 *
 * Listens to the element's `scroll` event (passively) and reports the current
 * `scrollLeft`/`scrollTop`. Updates are throttled to animation frames via
 * `useRafState` to keep scrolling smooth.
 *
 * @param ref A ref pointing to the scrollable element to observe.
 * @returns A `{ x, y }` object with the current horizontal and vertical scroll
 *   offsets in pixels.
 *
 * @example
 * const ref = useRef<HTMLDivElement>(null)
 * const { x, y } = useScroll(ref)
 * return <div ref={ref} style={{ overflow: 'auto' }}>...</div>
 */
const useScroll = (ref: RefObject<HTMLElement>): State => {
  if (process.env.NODE_ENV === 'development') {
    if (typeof ref !== 'object' || typeof ref.current === 'undefined') {
      // console.error('`useScroll` expects a single ref argument.')
    }
  }

  const [state, setState] = useRafState<State>({
    x: 0,
    y: 0,
  })

  useEffect(() => {
    const handler = () => {
      if (ref.current) {
        setState({
          x: ref.current.scrollLeft,
          y: ref.current.scrollTop,
        })
      }
    }

    if (ref.current) {
      on(ref.current, 'scroll', handler, {
        capture: false,
        passive: true,
      })
    }

    return () => {
      if (ref.current) {
        // eslint-disable-next-line react-compiler/react-compiler
        // eslint-disable-next-line react-hooks/exhaustive-deps
        off(ref.current, 'scroll', handler)
      }
    }

    // eslint-disable-next-line react-compiler/react-compiler
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref])

  return state
}

export default useScroll
