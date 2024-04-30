import React from 'react'

export type Change<T> = {
  qualifiedProperty: string
  originalValue: T | undefined
  lastValue: T | undefined
  newValue: T | undefined
}

export type EditorContextValue = {
  submitChange: <T>(change: Change<T>) => void
}

export const editorContext = React.createContext<EditorContextValue>({
  submitChange: () => {},
})

export default function useEditor() {
  const context = React.useContext(editorContext)
  return context
}
