import {createContext} from 'react'

/**
 * When the drag handle and the remove button of an item are shown. With
 * `hover` they only become visible once the item is hovered or focused, which
 * keeps rows uncluttered. They keep reserving their space either way, so that
 * the row does not reflow when the pointer enters it.
 */
export type ReorderableListActionsVisibility = 'always' | 'hover'

/**
 * Which side of an item one of its buttons sits on, or `hidden` to leave it
 * out. Note that a hidden drag handle stays in the dom, because removing it
 * makes dragging unreliable.
 */
export type ReorderableListItemActionPosition = 'left' | 'right' | 'hidden'

/** Horizontal padding of an item, in theme spacing units. */
export const defaultItemPadding = 2

export type ReorderableListContextValue = {
  /**
   * Whether the list is in editing mode.
   * When true, drag handles and remove buttons are visible.
   */
  editing: boolean
  /**
   * When the drag handle and the remove button are shown.
   */
  actionsVisibility: ReorderableListActionsVisibility
  /**
   * Which side the drag handle sits on.
   */
  reorderPosition: ReorderableListItemActionPosition
  /**
   * Which side the remove button sits on. In a pinned list this is the unpin
   * button.
   */
  removePosition: ReorderableListItemActionPosition
  /**
   * Horizontal padding of an item, in theme spacing units.
   */
  itemPadding: number
}

export const ReorderableListContext =
  createContext<ReorderableListContextValue>({
    editing: false,
    actionsVisibility: 'always',
    reorderPosition: 'right',
    removePosition: 'right',
    itemPadding: defaultItemPadding,
  })
