import React from 'react'

import {LayoutItem} from './Layout'

export function editableLayout<Layout extends LayoutItem = LayoutItem>(
  layout: Layout,
  editable?: boolean,
): Layout {
  if (layout.editable === undefined) {
    return {...layout, editable}
  } else {
    return {
      ...layout,
      editable: editable && layout.editable,
    }
  }
}

type LayoutPropsContextValue = {
  action?: React.ReactNode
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
