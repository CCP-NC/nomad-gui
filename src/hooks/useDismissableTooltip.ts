import {useRef, useState} from 'react'

export interface DismissableTooltip {
  /** Spread on the `Tooltip`. */
  tooltipProps: {
    open: boolean
    onOpen: () => void
    onClose: () => void
    slotProps: {popper: {keepMounted: boolean; transition: boolean}}
    enterNextDelay: number
  }
  /** Spread on the `Tooltip` child, i.e. the anchor element. */
  anchorProps: {
    onPointerEnter: () => void
    onPointerDown: () => void
  }
}

/**
 * Turns a MUI `Tooltip` into a controlled one that closes on pointer press.
 *
 * The default tooltip only closes once the pointer leaves the anchor, which
 * breaks down when the press navigates away: the tooltip popper is portaled
 * to `document.body`, and pages rendered through `KeepAliveOutlet` stay
 * mounted but frozen, so React neither hides the portal (it only hides the
 * top-most host nodes of the frozen subtree) nor lets the tooltip re-render
 * to close itself. The popper is then stranded on top of the new page.
 *
 * Closing on `pointerdown` avoids that, but only if nothing about the close
 * is deferred: `pointerdown` is a discrete event, so its state update is
 * flushed before the `click` that navigates, while the popper's exit
 * transition would still be running when the page freezes - and its unmount
 * is exactly what can no longer happen. A press therefore also turns the
 * popper's `transition` off, which makes `Popper` unmount it in the same
 * commit instead of waiting for `onExited`. Closes that come from the pointer
 * leaving keep their fade-out.
 */
export function useDismissableTooltip(): DismissableTooltip {
  const [open, setOpen] = useState(false)
  // Whether the popper must disappear synchronously rather than transition
  // out. Only ever true while the tooltip is closed, so it cannot leave a
  // visible tooltip without the transition props it needs.
  const [instant, setInstant] = useState(false)
  // Set while a pointer press dismisses the tooltip, so that an enterDelay
  // timer still pending from the preceding hover cannot re-open it after the
  // page has been frozen (a frozen subtree defers the update until it is
  // shown again, which would pop the tooltip up on the way back).
  const dismissed = useRef(false)

  return {
    tooltipProps: {
      open,
      onOpen: () => {
        if (!dismissed.current) {
          setInstant(false)
          setOpen(true)
        }
      },
      onClose: () => setOpen(false),
      slotProps: {popper: {keepMounted: false, transition: !instant}},
      // This delay prevents cases where the user moves the mouse over another tooltip
      // before a possible page transition has taken place.
      enterNextDelay: 5,
    },
    anchorProps: {
      onPointerEnter: () => {
        dismissed.current = false
      },
      onPointerDown: () => {
        dismissed.current = true
        setInstant(true)
        setOpen(false)
      },
    },
  }
}
