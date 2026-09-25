import React, {useCallback, useEffect, useMemo, useRef} from 'react'

import useLatest from './useLatest'

export type UseLongPressOptions = {
  /** How long the press has to be held, in milliseconds. Default is 500. */
  delay?: number
  /**
   * How far (in px) the pointer may move before the press is treated as a
   * scroll or drag and cancelled. Default is 10.
   */
  moveTolerance?: number
  /** Set to `false` to disable the long press. Default is `true`. */
  enabled?: boolean
}

export type LongPressHandlers = {
  onPointerDown: React.PointerEventHandler<HTMLElement>
  onPointerUp: React.PointerEventHandler<HTMLElement>
  onPointerMove: React.PointerEventHandler<HTMLElement>
  onPointerCancel: React.PointerEventHandler<HTMLElement>
  onPointerLeave: React.PointerEventHandler<HTMLElement>
  onContextMenu: React.MouseEventHandler<HTMLElement>
  onClickCapture: React.MouseEventHandler<HTMLElement>
}

/**
 * Detects a long press from touch or pen input. Mouse input is ignored, as
 * desktop interactions should use a regular click instead.
 *
 * The press is cancelled when it is released before `delay` or when the
 * pointer moves more than `moveTolerance`, e.g. because the user scrolls.
 * After a long press fired, the following `contextmenu` and `click` events are
 * suppressed, so that the press does not also open the native context menu
 * or activate the element.
 *
 * @param callback Called with the pointer down event once the press was held.
 * @returns Handlers to spread on the pressed element.
 *
 * @example
 * const longPressHandlers = useLongPress(() => copy(value))
 * return <span {...longPressHandlers}>{value}</span>
 */
export default function useLongPress(
  callback: (event: React.PointerEvent<HTMLElement>) => void,
  options?: UseLongPressOptions,
): LongPressHandlers {
  const {delay = 500, moveTolerance = 10, enabled = true} = options ?? {}
  const latestCallback = useLatest(callback)
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>()
  const startRef = useRef<{x: number; y: number}>()
  const firedRef = useRef(false)

  const cancel = useCallback(() => {
    if (timeoutRef.current !== undefined) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = undefined
    }
    startRef.current = undefined
  }, [])

  useEffect(() => cancel, [cancel])

  return useMemo(
    () => ({
      onPointerDown: (event: React.PointerEvent<HTMLElement>) => {
        firedRef.current = false
        if (!enabled || event.pointerType === 'mouse') return
        cancel()
        startRef.current = {x: event.clientX, y: event.clientY}
        timeoutRef.current = setTimeout(() => {
          timeoutRef.current = undefined
          startRef.current = undefined
          firedRef.current = true
          latestCallback.current(event)
        }, delay)
      },
      onPointerMove: (event: React.PointerEvent<HTMLElement>) => {
        const start = startRef.current
        if (!start) return
        const dx = event.clientX - start.x
        const dy = event.clientY - start.y
        if (dx * dx + dy * dy > moveTolerance * moveTolerance) {
          cancel()
        }
      },
      onPointerUp: cancel,
      onPointerCancel: cancel,
      onPointerLeave: cancel,
      onContextMenu: (event: React.MouseEvent<HTMLElement>) => {
        // Touch devices open the context menu on long press. Suppress it while
        // a press is pending or after it fired.
        if (timeoutRef.current !== undefined || firedRef.current) {
          event.preventDefault()
        }
      },
      onClickCapture: (event: React.MouseEvent<HTMLElement>) => {
        if (firedRef.current) {
          firedRef.current = false
          event.preventDefault()
          event.stopPropagation()
        }
      },
    }),
    [cancel, delay, enabled, latestCallback, moveTolerance],
  )
}
