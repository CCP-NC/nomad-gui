import {useCallback, useMemo, useState} from 'react'

import {EntryRequest, MSectionRequest} from '../../models/requestModels'
import {EntryResponse, MSectionResponse} from '../../models/responseModels'
import {LayoutItem} from '../layout/Item'
import useDataForRoute from '../routing/useDataForRoute'
import EditorDevTools from './EditorDevTools'
import {AbstractQuantity} from './QuantityEditor'
import SectionEditor from './SectionEditor'
import {Change, editorContext} from './useEditor'

/**
 * Traverses the given layout spec element populates the given request object with
 * required request based on all the quantity and subsSection elements in the layout.
 * @param element The layout spec element
 * @param request The (empty) request object to populate
 */
function calculateRequestFromLayout(
  element: LayoutItem,
  request: MSectionRequest,
) {
  function addRequest(
    request: unknown,
    property: string,
    parent: MSectionRequest,
  ) {
    let current = parent
    property.split('.').forEach((item, index, array) => {
      if (index === array.length - 1) {
        current[item] = request
      } else {
        if (current[item] === undefined) {
          current[item] = {} as MSectionRequest
        }
        current = current[item] as MSectionRequest
      }
    })
  }

  // TODO this should also get the schema to verify and layout against it
  // and to potentially get more information about the quantities and subSections,
  // e.g. if a subSection repeats.
  if ('children' in element) {
    for (const child of element.children) {
      calculateRequestFromLayout(child, request)
    }
  }
  if ((element as AbstractQuantity).quantity !== undefined) {
    addRequest('*', (element as AbstractQuantity).quantity, request)
  }
  if (element.type === 'subSection') {
    const subSectionRequest = {} as MSectionRequest
    calculateRequestFromLayout(element.layout, subSectionRequest)
    if (!element.repeats) {
      // TODO pagination?
      addRequest({'*': subSectionRequest}, element.subSection, request)
    } else {
      addRequest(subSectionRequest, element.subSection, request)
    }
  }
}

export type EntryEditorProps = {
  layout: LayoutItem
}

/**
 * Renders initially load data with the given layout. It provides the
 * right context to nested editors created by the layout. It
 * maintains the overall stack of changes. It executes delayed or
 * controlled saves or periodic updates through the API.
 */
export default function EntryEditor({layout}: EntryEditorProps) {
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
    if (layout) {
      calculateRequestFromLayout(layout, request.archive.data)
    }
    return request as EntryRequest
  }, [layout])

  const data = useDataForRoute<EntryRequest, EntryResponse>({request})

  const contextValue = useMemo(
    () => ({
      submitChange: (change: Change<unknown>) => {
        setChanges((changes) => {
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
        })
      },
      layout: editedLayout || layout,
      changes,
    }),
    [setChanges, layout, changes, editedLayout],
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
