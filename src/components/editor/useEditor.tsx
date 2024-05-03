import React from 'react'

import {LayoutItem} from '../layout/Item'

export type Change<T> = {
  qualifiedProperty: string
  originalValue: T | undefined
  lastValue: T | undefined
  newValue: T | undefined
}

export type EditorContextValue = {
  submitChange: <T>(change: Change<T>) => void
  changes: Change<unknown>[]
  layout?: LayoutItem
}

export const editorContext = React.createContext<EditorContextValue>({
  submitChange: () => {},
  changes: [],
})

export default function useEditor() {
  const context = React.useContext(editorContext)
  return context
}
