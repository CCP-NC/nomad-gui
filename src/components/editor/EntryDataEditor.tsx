import {useCallback, useMemo, useState} from 'react'

import {EntryRequest} from '../../models/requestModels'
import {EntryResponse, MSectionResponse} from '../../models/responseModels'
import {LayoutItem} from '../layout/Layout'
import useDataForRoute from '../routing/useDataForRoute'
import withErrorBoundary from '../withErrorBoundary'
import EditorDevTools from './EntryDataEditorDevTools'
import SectionEditor from './SectionEditor'
import {calculateRequestFromLayout} from './useEditor'

export type EntryDataEditorProps = {
  layout: LayoutItem
}

function Editor({layout}: EntryDataEditorProps) {
  const [editedLayout, setEditedLayout] = useState<LayoutItem | undefined>(
    undefined,
  )

  const handleLayoutChange = useCallback(
    (layout: LayoutItem) => {
      setEditedLayout(layout)
    },
    [setEditedLayout],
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

  return (
    <>
      <EditorDevTools onLayoutChange={handleLayoutChange} layout={layout} />
      <SectionEditor
        layout={editedLayout || layout}
        data={(data.data?.archive?.data as MSectionResponse) || {}}
        loading={data.loading}
      />
    </>
  )
}

const EntryDataEditor = withErrorBoundary(Editor, {
  message: 'Error in EntryDataEditor',
})

export default EntryDataEditor
