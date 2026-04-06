import {capitalize} from 'lodash-es'
import React, {useCallback, useEffect, useRef, useState} from 'react'

import {PinIcon} from '../misc/icons'
import {PinnedPage} from '../userStorage/useUserStoragePinned'
import ReorderableList, {ReorderableListItem} from './ReorderableList'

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
  onClearAll: () => void
  /**
   * Optional icon to display for each item.
   */
  itemIcon?: React.ReactNode
  /**
   * Number of item slots to reserve space for in the layout.
   * @default 3
   */
  reservedSlots?: number
  /**
   * Label for the type of items (e.g., "apps", "projects").
   * Used in the title and empty message.
   * @default "items"
   */
  itemLabel?: string
  /**
   * Whether items can be reordered via drag-and-drop.
   * @default false
   */
  reorderable?: boolean
  /**
   * Callback when items are reordered.
   * Receives the new ordered array of items.
   */
  onReorder?: (items: T[]) => void
  /**
   * Whether the list supports editing mode (remove items, reorder).
   * When true, shows an Edit button that toggles editing mode.
   * @default false
   */
  editable?: boolean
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
  reservedSlots = 3,
  itemLabel = 'items',
  onReorder,
  editable = true,
  renderItem,
}: PinnedItemsProps<T>) {
  // Local state for optimistic reordering during drag
  const [localItems, setLocalItems] = useState(items)
  // Ref to always access the latest localItems in callbacks (avoids stale closures)
  const localItemsRef = useRef(localItems)
  localItemsRef.current = localItems

  // Sync local state with props when items change externally
  useEffect(() => {
    setLocalItems(items)
  }, [items])

  const handleHover = useCallback(
    (draggedIndex: number | undefined, targetIndex: number | undefined) => {
      setLocalItems((prevItems) => {
        if (draggedIndex === undefined || targetIndex === undefined) {
          return prevItems
        }
        const newItems = [...prevItems]
        const [draggedItem] = newItems.splice(draggedIndex, 1)
        newItems.splice(targetIndex, 0, draggedItem)
        return newItems
      })
    },
    [],
  )

  const handleDropped = useCallback(() => {
    // Commit the reorder using ref to avoid stale closure
    onReorder?.(localItemsRef.current)
  }, [onReorder])

  const handleCanceled = useCallback(() => {
    // Reset to original order
    setLocalItems(items)
  }, [items])

  return (
    <ReorderableList
      title={`Pinned ${capitalize(itemLabel)}`}
      icon={<PinIcon color='primary' fontSize='small' />}
      emptyMessage={`No pinned ${itemLabel}`}
      reservedSlots={reservedSlots}
      editable={editable}
      onClearAll={onClearAll}
    >
      {localItems.map((item, index) => (
        <ReorderableListItem
          key={item?.id}
          onRemove={() => onUnpin(item)}
          index={index}
          onHover={handleHover}
          onDropped={handleDropped}
          onCanceled={handleCanceled}
        >
          {renderItem(item)}
        </ReorderableListItem>
      ))}
    </ReorderableList>
  )
}
