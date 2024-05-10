import {useCallback, useMemo, useState} from 'react'

import {EntryRequest} from '../../models/requestModels'
import {EntryResponse, MSectionResponse} from '../../models/responseModels'
import {LayoutItem} from '../layout/Item'
import useDataForRoute from '../routing/useDataForRoute'
import EditorDevTools from './EditorDevTools'
import SectionEditor from './SectionEditor'
import {Change, calculateRequestFromLayout, editorContext} from './useEditor'

export type EntryEditorProps = {
  layout: LayoutItem
  onChange?: (changes: Change<unknown>[]) => void
}

/**
 * Renders initially load data with the given layout. It provides the
 * right context to nested editors created by the layout. It
 * maintains the overall stack of changes. It executes delayed or
 * controlled saves or periodic updates through the API.
 */
export default function EntryEditor({layout, onChange}: EntryEditorProps) {
  const [changes, setChanges] = useState<Change<unknown>[]>([])
  const [editedLayout, setEditedLayout] = useState<LayoutItem | undefined>(
    undefined,
  )

  const request = useMemo(() => {
    const request = {
      archive: {
        data: {},
      },
    }
    calculateRequestFromLayout(layout, request.archive.data)
    return request as EntryRequest
  }, [layout])

  const data = useDataForRoute<EntryRequest, EntryResponse>({request})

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
      layout: editedLayout || layout,
      changes,
    }),
    [setChanges, layout, changes, editedLayout, onChange, updateChanges],
  )

  const handleLayoutChange = useCallback(
    (layout: LayoutItem) => {
      setEditedLayout(layout)
    },
    [setEditedLayout],
  )

  return (
    <editorContext.Provider value={contextValue}>
      <EditorDevTools onLayoutChange={handleLayoutChange} />
      <SectionEditor
        layout={editedLayout || layout}
        data={(data.data?.archive?.data as MSectionResponse) || {}}
        loading={data.loading}
      />
    </editorContext.Provider>
  )
}
