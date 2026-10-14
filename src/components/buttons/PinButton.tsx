import {IconButton, Tooltip} from '@mui/material'
import React from 'react'

import {PinIcon, UnpinIcon} from '../misc/icons'
import {useUserStorageEnabled} from '../userStorage/useUserStorage'

export type PinButtonProps = {
  /**
   * Whether the item is currently pinned.
   */
  pinned?: boolean
  /**
   * Called when the button is clicked. The caller owns `pinned` and flips it
   * in response.
   */
  onPin?: () => void
  /**
   * The singular, lower-case name of the thing being pinned, e.g. `project`.
   * It fills the tooltip: `Pin project` / `Unpin project`.
   */
  itemLabel: string
  /** Name of this item, used to distinguish repeated pin controls. */
  itemName?: string
  /**
   * The plural form used in the signed-out hint, `Sign in to pin projects`.
   * Defaults to `itemLabel` with an `s` appended.
   */
  itemLabelPlural?: string
  /**
   * Disables the button on top of the sign-in requirement. Pinning always
   * needs user storage, so the button is disabled when the user is signed
   * out regardless of this prop.
   */
  disabled?: boolean
  /**
   * Size of the icon. Defaults to the `IconButton` default, `medium`.
   */
  fontSize?: 'small' | 'medium' | 'large' | 'inherit'
  /**
   * Whether the click is kept from reaching an enclosing clickable row. Set
   * this where the button sits inside a selectable list item or table row.
   */
  stopPropagation?: boolean
  /**
   * Tab index of the button. The theme takes icon buttons out of the tab
   * order by default; pass `0` where the button should be reachable with Tab.
   */
  tabIndex?: number
}

/**
 * The shared pin toggle. Every place that can pin something uses this button,
 * so the affordance reads the same everywhere: an unpinned item offers a plain
 * pin, a pinned one offers the struck-through pin that undoes it. The icon
 * alone carries the state — the button is never tinted, because a coloured pin
 * and a struck-through pin would say the same thing twice.
 */
export default function PinButton({
  pinned,
  onPin,
  itemLabel,
  itemName,
  itemLabelPlural,
  disabled,
  fontSize,
  stopPropagation,
  tabIndex,
}: PinButtonProps) {
  const enabled = useUserStorageEnabled()
  const isDisabled = disabled || !enabled

  const resolvedItemLabelPlural =
    itemLabelPlural === undefined ? itemLabel + 's' : itemLabelPlural
  const title = !enabled
    ? `Sign in to pin ${resolvedItemLabelPlural}`
    : pinned
      ? `Unpin ${itemLabel}`
      : `Pin ${itemLabel}`

  // The event is annotated because IconButton is an OverridableComponent, and
  // TypeScript cannot contextually type a callback parameter through its
  // overloaded call signatures.
  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (stopPropagation) {
      event.preventDefault()
      event.stopPropagation()
    }
    onPin?.()
  }

  return (
    <Tooltip title={title}>
      {/* A disabled button fires no events, so the tooltip needs a wrapper
          that still does. */}
      <span>
        <IconButton
          size='small'
          aria-label={`${title}${itemName ? ` ${itemName}` : ''}`}
          disabled={isDisabled}
          tabIndex={tabIndex}
          onClick={handleClick}
        >
          {pinned ? (
            <UnpinIcon fontSize={fontSize} />
          ) : (
            <PinIcon fontSize={fontSize} />
          )}
        </IconButton>
      </span>
    </Tooltip>
  )
}
