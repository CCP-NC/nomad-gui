import React, {useCallback, useEffect, useRef, useState} from 'react'

import PinButton from '../buttons/PinButton'
import {PinnedPage} from '../userStorage/useUserStoragePinned'
import {ReorderableListContent, ReorderableListItem} from './ReorderableList'
import {
  ReorderableListActionsVisibility,
  ReorderableListItemActionPosition,
} from './ReorderableListContext'

export type PinnedItemsListProps<T extends {id: string} = PinnedPage> = {
  /**
   * Array of pinned pages to display.
   */
  items: T[]
  /**
   * Callback when a single item is unpinned.
   */
  onUnpin: (item: T) => void
  /**
   * Plural label for the pinned item type, used to describe the unpin action.
   */
  itemLabel?: string
  /**
   * Callback when items are reordered. Receives the new ordered array of
   * items. Without it the items cannot be dragged into a new order.
   */
  onReorder?: (items: T[]) => void
  /**
   * Maximum number of items to show while not expanded. When undefined, all
   * items are shown and no expand toggle is rendered.
   */
  maxVisibleItems?: number
  /**
   * Whether the list is expanded to show all items.
   * When undefined, the component manages expansion state internally.
   */
  expanded?: boolean
  /**
   * Callback when the expand/collapse state changes.
   */
  onExpandToggle?: (expanded: boolean) => void
  /**
   * Removes the separator drawn between the items.
   */
  disableDividers?: boolean
  /**
   * Removes the card the items sit on.
   */
  disablePaper?: boolean
  /**
   * When the drag handle and the unpin button of an item are shown. Defaults
   * to `always`.
   */
  actionsVisibility?: ReorderableListActionsVisibility
  /**
   * Which side of an item its drag handle sits on. Defaults to `right`.
   */
  reorderPosition?: ReorderableListItemActionPosition
  /**
   * Which side of an item its unpin button sits on. Defaults to `right`.
   */
  removePosition?: ReorderableListItemActionPosition
  /**
   * Horizontal padding of the items, in theme spacing units.
   */
  itemPadding?: number
  /**
   * Custom render function for each item
   */
  renderItem: (item: T) => React.ReactNode
}

/**
 * The pinned items themselves on a card of their own, with drag-to-reorder and
 * an unpin button, but without the header and the reserved height that
 * `PinnedItems` adds around them. Use this where that chrome does not fit, e.g.
 * in a navigation menu, where `disablePaper` drops the card as well.
 */
export default function PinnedItemsList<T extends {id: string} = PinnedPage>({
  items,
  onUnpin,
  itemLabel = 'items',
  onReorder,
  maxVisibleItems,
  expanded,
  onExpandToggle,
  disableDividers,
  disablePaper,
  actionsVisibility,
  reorderPosition,
  removePosition,
  itemPadding,
  renderItem,
}: PinnedItemsListProps<T>) {
  const singularItemLabel = itemLabel.endsWith('s')
    ? itemLabel.slice(0, -1)
    : itemLabel

  // Local state for optimistic reordering during drag
  const [localItems, setLocalItems] = useState(items)
  // Ref to always access the latest localItems in callbacks (avoids stale closures)
  const localItemsRef = useRef(localItems)
  useEffect(() => {
    localItemsRef.current = localItems
  }, [localItems])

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
    <ReorderableListContent
      maxVisibleItems={maxVisibleItems}
      expanded={expanded}
      onExpandToggle={onExpandToggle}
      disableDividers={disableDividers}
      disablePaper={disablePaper}
      actionsVisibility={actionsVisibility}
      reorderPosition={reorderPosition}
      removePosition={removePosition}
      itemPadding={itemPadding}
    >
      {localItems.map((item, index) => (
        <ReorderableListItem
          key={item?.id}
          onRemove={() => onUnpin(item)}
          removeControl={
            <PinButton
              pinned
              itemLabel={singularItemLabel}
              itemLabelPlural={itemLabel}
              onPin={() => onUnpin(item)}
            />
          }
          index={index}
          onHover={handleHover}
          onDropped={handleDropped}
          onCanceled={handleCanceled}
        >
          {renderItem(item)}
        </ReorderableListItem>
      ))}
    </ReorderableListContent>
  )
}
