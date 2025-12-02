import {Alert} from '@mui/material'
import {useEffect, useMemo, useRef, useState} from 'react'

import ErrorMessage from '../../components/app/ErrorMessage'
import useArchive from '../../components/archive/useArchive'
import {calculateRequestFromLayout} from '../../components/editor/utils'
import {LayoutItem} from '../../components/layout/Layout'
import ErrorBoundary from '../../components/misc/ErrorBoundary'
import useSelect from '../../components/navigation/useSelect'
import useRoute from '../../components/routing/useRoute'
import useSearch from '../../components/routing/useSearch'
import useApi from '../../hooks/useApi'
import usePermissions from '../../hooks/usePermissions'
import {MSectionRequest} from '../../models/graphRequestModels'
import {EntryResponse, MSectionResponse} from '../../models/graphResponseModels'
import useEntry from './EntryContext'
import EntryDataEditor from './EntryDataEditor'
import EntryPageTitle from './EntryPageTitle'
import EntrySection from './EntrySection'
import entryRoute from './entryRoute'

function EntryOverviewEditor({
  layout,
  writable,
}: {
  layout: LayoutItem
  writable: boolean
}) {
  const api = useApi()
  const {fullMatch} = useRoute()
  const archive = useArchive()
  const [error, setError] = useState<Error | undefined>()
  const setLoading = useState<boolean>(true)[1]
  const entryId = fullMatch[fullMatch.length - 2].params.entryId as string

  // Formulate the graph request based on the layout.
  const request = useMemo(() => {
    const request = {entries: {[entryId]: {archive: {}}}}
    if (layout)
      calculateRequestFromLayout(layout, request.entries[entryId].archive)
    return request
  }, [layout, entryId])

  // Determine whether the data is available
  const loadingRef = useRef<boolean>(true)
  loadingRef.current = !archive.hasRequestBeenMade(
    request.entries[entryId]['archive'] as MSectionRequest,
  )

  // Update the archive data
  useEffect(() => {
    async function fetchData() {
      if (!api) return
      try {
        const archiveRequest = request.entries[entryId]['archive']
        setLoading(true)
        const response = await api.graph(request)
        const archiveResponse = (response.entries?.[entryId] as EntryResponse)
          .archive
        archive.startUpdate(archiveRequest as MSectionRequest)
        archive.commitUpdate(archiveResponse as MSectionResponse, response)
      } catch (e) {
        setError(e as Error)
        archive.abortUpdate()
      } finally {
        setLoading(false)
        loadingRef.current = false
      }
    }
    if (loadingRef.current) {
      fetchData()
    }
  }, [archive, request, entryId, api, setLoading])

  return (
    <ErrorBoundary>
      {error ? (
        <ErrorMessage error={error} />
      ) : (
        <EntryDataEditor
          layout={layout}
          loading={loadingRef.current}
          writable={writable}
        />
      )}
    </ErrorBoundary>
  )
}

export default function EntryOverview() {
  const {canWrite} = usePermissions()
  const {preview} = useSearch(entryRoute)
  const {isPage, isSelect} = useSelect()
  const {index, layout} = useEntry()
  const writable =
    canWrite && isPage && !preview && index.parser_name === 'parsers/archive'

  // This memo is an optimization to avoid re-rendering the entire EntryOverviewEditor
  // after usePage causes a scroll event triggered rerender that only effects the page
  // title.
  const pageContent = useMemo(() => {
    return (
      <>
        {layout.overview?.children?.length === 0 ? (
          <Alert severity='info'>No items to display.</Alert>
        ) : (
          <EntryOverviewEditor
            layout={layout.overview as LayoutItem}
            writable={writable}
          />
        )}
        {isSelect && <EntrySection />}
      </>
    )
  }, [writable, isSelect, layout])

  return (
    <>
      {isPage && (
        <EntryPageTitle
          projectId={index.upload_id as string}
          mainfile={index.mainfile as string}
          writable={writable}
        />
      )}
      {pageContent}
    </>
  )
}
