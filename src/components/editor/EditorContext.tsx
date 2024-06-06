import {PropsWithChildren, useCallback, useMemo, useState} from 'react'

import {Change, editorContext} from './useEditor'

export type EntryEditorProps = {
  onChange?: (changes: Change<unknown>[]) => void
} & PropsWithChildren

export default function EditorContext({onChange, children}: EntryEditorProps) {
  const [changes, setChanges] = useState<Change<unknown>[]>([])

  const updateChanges = useCallback(
    (change: Change<unknown>, changes: Change<unknown>[]) => {
      if (changes.length === 0) {
        return [change]
      }

      if (
        changes[changes.length - 1].qualifiedProperty ===
        change.qualifiedProperty
      ) {
        return [...changes.slice(0, -1), change]
      }

      return [...changes, change]
    },
    [],
  )

  const contextValue = useMemo(
    () => ({
      submitChange: (change: Change<unknown>) => {
        const newChanges = updateChanges(change, changes)
        setChanges(newChanges)
        onChange?.(newChanges)
      },
      changes,
    }),
    [setChanges, changes, onChange, updateChanges],
  )

  return (
    <editorContext.Provider value={contextValue}>
      {children}
    </editorContext.Provider>
  )
}
