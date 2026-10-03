import {RefObject, useLayoutEffect} from 'react'

/**
 * The nearest ancestor that sticky positioning uses as the scrollport.
 */
function getScrollport(element: HTMLElement): HTMLElement {
  for (
    let parent = element.parentElement;
    parent;
    parent = parent.parentElement
  ) {
    const {overflowX, overflowY} = getComputedStyle(parent)
    if (/auto|scroll|hidden/.test(`${overflowX} ${overflowY}`)) return parent
  }
  return document.documentElement
}

/**
 * Sizes the element so that it always reaches the bottom of the visible part of
 * its scrollport, wherever the element currently is on the screen. Meant for
 * sticky columns that should look like they fill the rest of the screen. The
 * bottom margin of the element is kept free below it.
 *
 * The element must not take up vertical space in the layout (e.g. its sticky
 * container has zero height), otherwise growing it would extend the
 * scrollable area and with it the element. The height is set on the DOM
 * directly, so that scrolling does not re-render the element.
 */
export default function useFillScrollport(
  ref: RefObject<HTMLElement | null>,
  enabled = true,
) {
  useLayoutEffect(() => {
    const element = ref.current
    if (!element || !enabled) return

    const scrollport = getScrollport(element)
    const isRoot = scrollport === document.documentElement
    const scrollTarget = isRoot ? window : scrollport

    const update = () => {
      const scrollportTop = isRoot
        ? 0
        : scrollport.getBoundingClientRect().top + scrollport.clientTop
      const marginBottom =
        parseFloat(getComputedStyle(element).marginBottom) || 0
      const height =
        scrollportTop +
        scrollport.clientHeight -
        marginBottom -
        element.getBoundingClientRect().top
      element.style.height = `${Math.max(height, 0)}px`
    }

    // When the content shrinks, the element would keep the scrollable area
    // at its old size. Collapsing it first lets the scroll position clamp to
    // the new content before measuring.
    const reset = () => {
      element.style.height = '0px'
      update()
    }

    update()
    scrollTarget.addEventListener('scroll', update, {passive: true})
    // For the root scrollport the observer watches the document and not the
    // viewport, so a window resize needs its own listener.
    window.addEventListener('resize', reset)
    const observer = new ResizeObserver(reset)
    observer.observe(scrollport)
    for (const child of Array.from(scrollport.children)) {
      observer.observe(child)
    }

    return () => {
      scrollTarget.removeEventListener('scroll', update)
      window.removeEventListener('resize', reset)
      observer.disconnect()
      element.style.height = ''
    }
  }, [ref, enabled])
}
