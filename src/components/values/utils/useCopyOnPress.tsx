import {Theme, alpha, useMediaQuery} from '@mui/material'
import React, {useCallback, useMemo, useState} from 'react'

import useCopyToClipboard from '../../../hooks/useCopyToClipboard'
import useLongPress, {LongPressHandlers} from '../../../hooks/useLongPress'

export type CopyOnPress = {
  /** Whether the element copies on press at all. */
  enabled: boolean
  /**
   * Whether the device can hover. If so, copying is done by click and hinted
   * with a tooltip. Otherwise, copying is done by long press and only
   * confirmed with a tooltip.
   */
  canHover: boolean
  /** True after a successful copy until the tooltip closes. */
  copied: boolean
  /** Spread on the `Tooltip`. */
  tooltipProps: {
    open: boolean
    onOpen: () => void
    onClose: () => void
    enterDelay: number
    enterNextDelay: number
  }
  /** Spread on the pressed element. Native buttons use their built-in keyboard activation. */
  anchorProps: Partial<LongPressHandlers> & {
    onClick?: React.MouseEventHandler<HTMLElement>
    onKeyDown?: React.KeyboardEventHandler<HTMLElement>
  }
  /** Merge into the pressed element's `sx`. */
  sx: object
}

const copiedResetDelay = 200
const touchCopiedResetDelay = 1000

// A light primary tinted background with a thin primary border. Both extend
// beyond the text without affecting layout: the background with a box shadow,
// the border with an offset outline. The outline and shadow are always present
// and only change color, as transitions cannot animate the outline appearing.
const resting = {
  boxShadow: '0 0 0 3px transparent',
  outline: '1px solid transparent',
  outlineOffset: '3px',
}
function createHighlight(background: number, ring: number, outline: number) {
  return {
    backgroundColor: (theme: Theme) =>
      alpha(theme.palette.primary.main, background),
    boxShadow: (theme: Theme) =>
      `0 0 0 3px ${alpha(theme.palette.primary.main, ring)}`,
    outlineColor: (theme: Theme) => alpha(theme.palette.primary.main, outline),
  }
}
const highlight = createHighlight(0.05, 0.08, 0.3)
// A stronger highlight confirms the copy while "Copied!" is shown.
const copiedHighlight = createHighlight(0.12, 0.16, 0.7)

/**
 * Makes an element copy the given value when pressed.
 *
 * On devices that can hover, a click copies. A tooltip hints at this and
 * confirms the copy. Clicks that end a text selection within the element do
 * not copy, so that users can still select parts of the text.
 * On touch devices, a long press copies and a tooltip confirms it.
 * Native buttons also copy on click on touch devices and use the browser's
 * built-in Enter/Space activation.
 *
 * @param copyValue The value to copy. Copying is disabled when `undefined`.
 * @param options.nativeButton Whether the pressed element is a native button.
 */
export default function useCopyOnPress(
  copyValue: string | undefined,
  {nativeButton = false}: {nativeButton?: boolean} = {},
): CopyOnPress {
  const enabled = copyValue !== undefined
  const canHover = useMediaQuery('(hover: hover)')
  const {copied, copy, reset} = useCopyToClipboard()
  const [open, setOpen] = useState(false)

  const handleClick = useCallback(
    (event: React.MouseEvent<HTMLElement>) => {
      if (copyValue === undefined) return
      const selection = window.getSelection()
      if (
        selection &&
        !selection.isCollapsed &&
        event.currentTarget.contains(selection.anchorNode)
      ) {
        return
      }
      event.stopPropagation()
      void copy(copyValue).then((success) => {
        if (success && !canHover) reset(touchCopiedResetDelay)
      })
    },
    [canHover, copy, copyValue, reset],
  )

  const handleLongPress = useCallback(() => {
    if (copyValue === undefined) return
    void copy(copyValue).then((success) => {
      // There is no pointer leaving to close the tooltip on touch devices,
      // show the copied tooltip and highlight for a moment instead.
      if (success) reset(touchCopiedResetDelay)
    })
  }, [copy, copyValue, reset])

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLElement>) => {
      if (
        copyValue === undefined ||
        (event.key !== 'Enter' && event.key !== ' ')
      ) {
        return
      }
      event.preventDefault()
      event.stopPropagation()
      void copy(copyValue)
    },
    [copy, copyValue],
  )

  const longPressHandlers = useLongPress(handleLongPress, {enabled})

  const tooltipProps = useMemo(
    () => ({
      open: enabled && (canHover ? open : copied),
      onOpen: () => setOpen(true),
      onClose: () => {
        setOpen(false)
        // On touch devices, the long press resets the copied state itself.
        if (canHover) reset(copiedResetDelay)
      },
      enterDelay: 300,
      enterNextDelay: 300,
    }),
    [canHover, copied, enabled, open, reset],
  )

  const anchorProps = useMemo(
    () =>
      enabled
        ? {
            ...longPressHandlers,
            ...(canHover || nativeButton ? {onClick: handleClick} : {}),
            ...(!nativeButton && {onKeyDown: handleKeyDown}),
          }
        : {},
    [
      canHover,
      enabled,
      handleClick,
      handleKeyDown,
      longPressHandlers,
      nativeButton,
    ],
  )

  const sx = useMemo(
    () =>
      enabled
        ? {
            borderRadius: '2px',
            ...resting,
            transition:
              'background-color 50ms, box-shadow 50ms, outline-color 50ms',
            // The highlight extends beyond the text with a box shadow instead
            // of padding, as padding (with compensating negative margins)
            // breaks the intrinsic width of the text, e.g. in lists.
            // Keep the copied highlight also after the pointer left or the
            // press ended, until the copied state is reset.
            ...(copied && copiedHighlight),
            '@media (hover: hover)': {
              cursor: 'pointer',
              '&:hover': copied ? copiedHighlight : highlight,
            },
            '@media (hover: none)': {
              WebkitTouchCallout: 'none',
              userSelect: 'none',
              '&:active': copied ? copiedHighlight : highlight,
            },
          }
        : // Keep the transparent outline also when disabled. Otherwise, once
          // enabled, the outline color transitions from the text color.
          resting,
    [copied, enabled],
  )

  return {enabled, canHover, copied, tooltipProps, anchorProps, sx}
}
