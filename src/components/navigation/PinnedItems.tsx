import {capitalize} from 'lodash-es'
import React from 'react'

import {PinIcon} from '../misc/icons'
import {PinnedPage} from '../userStorage/useUserStoragePinned'
import PinnedItemsList from './PinnedItemsList'
import ReorderableList from './ReorderableList'

/**
 * Where the pinned items are shown. The `page` variant gives them a title and
 * puts them on a card, the `menu` variant renders the bare list so that it fits
 * into a navigation menu.
 */
export type PinnedItemsVariant = 'page' | 'menu'

/** Number of items shown before the list has to be expanded. */
const maxVisibleItemsByVariant: Record<PinnedItemsVariant, number> = {
  page: 3,
  // A menu column is taller than a page card, so it can afford more
  menu: 5,
}

/** Horizontal padding of an item, in theme spacing units. */
const itemPaddingByVariant: Record<PinnedItemsVariant, number> = {
  page: 2,
  menu: 1,
}

export type PinnedItemsProps<T extends {id: string} = PinnedPage> = {
  /**
   * Array of pinned pages to display.
   */
  items: T[]
  /**
   * Callback when a single item is unpinned.
   */
  onUnpin: (item: T) => void
  /**
   * Callback when all items are cleared.
   */
  onClearAll?: () => void
  /**
   * Number of item slots to reserve space for in the layout. Only used by the
   * `page` variant.
   */
  reservedSlots?: number
  /**
   * Label for the type of items (e.g., "apps", "projects").
   * Used in the title and empty message.
   */
  itemLabel?: string
  /**
   * Callback when items are reordered.
   * Receives the new ordered array of items.
   */
  onReorder?: (items: T[]) => void
  /**
   * Where the items are shown. Controls the surrounding visuals.
   */
  variant?: PinnedItemsVariant
  /**
   * Custom render function for each item
   */
  renderItem: (item: T) => React.ReactNode
}

/**
 * A container component for displaying pinned pages.
 * Shows pinned items with navigation and removal capabilities.
 * Supports optional drag-and-drop reordering.
 */
export default function PinnedItems<T extends {id: string} = PinnedPage>({
  items,
  onUnpin,
  onClearAll,
  reservedSlots = 1,
  itemLabel = 'items',
  onReorder,
  variant = 'page',
  renderItem,
}: PinnedItemsProps<T>) {
  const list = (
    <PinnedItemsList
      items={items}
      onUnpin={onUnpin}
      itemLabel={itemLabel}
      onReorder={onReorder}
      maxVisibleItems={maxVisibleItemsByVariant[variant]}
      // In a menu the items are not on a card of their own, so separating them
      // would only add noise.
      disableDividers={variant === 'menu'}
      // A menu column already sits on a surface of its own, so a card here
      // would only stack one card on top of another.
      disablePaper={variant === 'menu'}
      // Menu rows are narrow, so the actions only claim space while in use
      actionsVisibility={variant === 'menu' ? 'hover' : 'always'}
      // The menu grabs items from the start of the row, leaving the unpin
      // button at the end where it is on a page too
      reorderPosition={variant === 'menu' ? 'left' : 'right'}
      // The buttons on either side already keep the content off the edges
      itemPadding={itemPaddingByVariant[variant]}
      renderItem={renderItem}
    />
  )

  if (variant === 'menu') {
    // The menu item containing this list is only expandable when there is
    // something to show, so an empty placeholder would never be seen.
    return items.length === 0 ? null : list
  }

  return (
    <ReorderableList
      title={`Pinned ${capitalize(itemLabel)}`}
      icon={<PinIcon color='primary' fontSize='small' />}
      emptyMessage={`No pinned ${itemLabel}`}
      reservedSlots={reservedSlots}
      isEmpty={items.length === 0}
      editing={true}
      onClearAll={onClearAll}
    >
      {list}
    </ReorderableList>
  )
}
