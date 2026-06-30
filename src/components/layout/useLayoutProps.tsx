import React from 'react'

type LayoutPropsContextValue = {
  action?: React.ReactNode
  /**
   * Allows a descendant (e.g. the section content) to inject an action into its
   * enclosing card header. Pass `null` to clear it.
   */
  registerHeaderAction?: (action: React.ReactNode) => void
}

/**
 * This context allows to pass additional props to the layout components.
 */
export const layoutPropsContext =
  React.createContext<LayoutPropsContextValue | null>(null)

/**
 * @returns The current layout context value or an empty object.
 */
export default function useLayoutProps(): Partial<LayoutPropsContextValue> {
  return React.useContext(layoutPropsContext) || {}
}
