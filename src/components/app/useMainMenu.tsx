import React, {useContext} from 'react'

export type MainMenuContext = {
  /**
   * Whether the menu is collapsed, i.e. shows icons only.
   */
  collapsed: boolean
  /**
   * Collapses/uncollapses the menu. Does nothing if the menu does not allow
   * collapsing.
   */
  setCollapsed: (collapsed: boolean) => void
  /**
   * The nesting level of the item within the menu. Top-level items have depth
   * zero, their children depth one, and so on.
   */
  depth: number
  /**
   * Which items are currently showing their sub items, keyed by item id. Items
   * missing from the map fall back to their own `defaultExpanded`.
   */
  expandedItems?: Record<string, boolean>
  /**
   * Remembers whether an item shows its sub items. Optional: without it items
   * keep their expanded state in local component state only.
   */
  setItemExpanded?: (id: string, expanded: boolean) => void
}

export const mainMenuContext = React.createContext<MainMenuContext>({
  collapsed: false,
  setCollapsed: () => {},
  depth: 0,
})

/**
 * Gives access to the state of the surrounding main menu. Used by menu items to
 * adapt to the collapsed state and to their nesting level.
 */
export default function useMainMenu() {
  return useContext(mainMenuContext)
}
