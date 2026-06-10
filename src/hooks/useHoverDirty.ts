import { RefObject, useEffect, useState } from 'react'
import { off, on } from './utils'

// kudos: https://usehooks.com/
/**
 * React UI sensor hook that tracks if some element is being hovered by a mouse.
 *
 * This hook takes an existing ref instead of injecting an
 * element, hence "dirty" — it mutates state in response to DOM events on a node
 * you already control.
 *
 * @param ref A ref pointing to the element to watch for hover.
 * @param enabled Whether hover tracking is active. Defaults to `true`; set to
 *   `false` to detach the listeners.
 * @returns `true` while the pointer is over the element, otherwise `false`.
 *
 * @example
 * const ref = useRef<HTMLDivElement>(null)
 * const isHovered = useHoverDirty(ref)
 * return <div ref={ref}>{isHovered ? 'Hovering' : 'Not hovering'}</div>
 */
const useHoverDirty = (ref: RefObject<Element>, enabled: boolean = true) => {
  if (process.env.NODE_ENV === 'development') {
    if (typeof ref !== 'object' || typeof ref.current === 'undefined') {
      // console.error('useHoverDirty expects a single ref argument.')
    }
  }

  const [value, setValue] = useState(false)

  useEffect(() => {
    const onMouseOver = () => setValue(true)
    const onMouseOut = () => setValue(false)

    if (enabled && ref && ref.current) {
      on(ref.current, 'mouseover', onMouseOver)
      on(ref.current, 'mouseout', onMouseOut)
    }

    // fixes react-hooks/exhaustive-deps warning about stale ref elements
    const { current } = ref

    return () => {
      if (enabled && current) {
        off(current, 'mouseover', onMouseOver)
        off(current, 'mouseout', onMouseOut)
      }
    }
  }, [enabled, ref])

  return value
}

export default useHoverDirty
