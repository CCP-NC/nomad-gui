import {useCallback, useMemo, useState} from 'react'

import {EntryRequest, MSectionRequest} from '../../models/requestModels'
import {EntryResponse, MSectionResponse} from '../../models/responseModels'
import {archiveRequest} from '../../pages/entry/entryRoute'
import useArchive from '../archive/useArchive'
import {Layout, LayoutItem} from '../layout/Layout'
import useDataForRoute from '../routing/useDataForRoute'
import withErrorBoundary from '../withErrorBoundary'
import EditorDevTools from './EntryDataEditorDevTools'
import {calculateRequestFromLayout} from './utils'

export type EntryDataEditorProps = {
  layout: LayoutItem
}

/**
 * Provides an editor (this can also be a read only "editor") for the data
 * of the current entry (depends on route) based on a given `layout`.
 */
const EntryDataEditor = withErrorBoundary(
  function Editor({layout}: EntryDataEditorProps) {
    const archive = useArchive()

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
          ...archiveRequest,
        },
      }
      calculateRequestFromLayout(layout, request.archive)
      return request as EntryRequest
    }, [layout])

    const onFetch = useCallback(
      (data: EntryResponse) => {
        archive.updateArchive(
          request.archive as MSectionRequest,
          data?.archive as MSectionResponse,
        )
      },
      [archive, request],
    )

    useDataForRoute<EntryRequest, EntryResponse>({
      request,
      onFetch,
    })

    return (
      <>
        <EditorDevTools onLayoutChange={handleLayoutChange} layout={layout} />
        <Layout layout={editedLayout || layout} />
      </>
    )
  },
  {message: 'Error in EntryDataEditor'},
)

export default EntryDataEditor
