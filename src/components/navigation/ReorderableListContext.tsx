import {createContext} from 'react'

export type ReorderableListContextValue = {
  /**
   * Whether the list is in editing mode.
   * When true, drag handles and remove buttons are visible.
   */
  editing: boolean
}

export const ReorderableListContext =
  createContext<ReorderableListContextValue>({
    editing: false,
  })
