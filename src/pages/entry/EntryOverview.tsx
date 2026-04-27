import {Alert, Button} from '@mui/material'
import {Link, useParams, useSearch} from '@tanstack/react-router'
import {useEffect, useMemo, useRef, useState} from 'react'

import useApi from '../../api/useApi'
import ErrorMessage from '../../components/app/ErrorMessage'
import EditRedo from '../../components/archive/EditRedo'
import EditSave from '../../components/archive/EditSave'
import EditUndo from '../../components/archive/EditUndo'
import PreviewButton from '../../components/archive/PreviewButton'
import useArchive from '../../components/archive/useArchive'
import {calculateRequestFromLayout} from '../../components/editor/utils'
import {LayoutItem} from '../../components/layout/Layout'
import ErrorBoundary from '../../components/misc/ErrorBoundary'
import {FileIcon, GoToIcon} from '../../components/misc/icons'
import {PageActions} from '../../components/page/PageActions'
import {PageContent} from '../../components/page/PageContent'
import useAuth from '../../hooks/useAuth'
import {useUserGroups} from '../../hooks/useUserGroups'
import {MSectionRequest} from '../../models/graphRequestModels'
import {EntryResponse, MSectionResponse} from '../../models/graphResponseModels'
import {PermissionsData, getPermissions} from '../../utils/permissions'
import useEntry from './EntryContext'
import EntryDataEditor from './EntryDataEditor'
import EntryLayoutSelector from './EntryLayoutSelector'

function EntryOverviewEditor({
  layout,
  writable,
}: {
  layout: LayoutItem
  writable: boolean
}) {
  const api = useApi()
  const {entryId} = useParams({strict: false}) as {entryId: string}
  const archive = useArchive()
  const [error, setError] = useState<Error | undefined>()
  const setLoading = useState<boolean>(true)[1]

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
        const rawArchiveResponse = (
          response.source?.entries?.[entryId] as EntryResponse
        )?.archive as MSectionResponse | undefined
        archive.startUpdate(archiveRequest as MSectionRequest)
        archive.commitUpdate(
          archiveResponse as MSectionResponse,
          response,
          rawArchiveResponse,
        )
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
  const {preview} = useSearch({strict: false})
  const {index, layout} = useEntry()
  const {user} = useAuth()
  const {userGroups} = useUserGroups()
  const {canWrite} = getPermissions(
    user,
    userGroups,
    index as unknown as PermissionsData,
  )
  const mainfileUrl = `/projects/${index.upload_id}/files/${index.mainfile}`
  const writable = canWrite && index.parser_name === 'parsers/archive'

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
            writable={writable && !preview}
          />
        )}
      </>
    )
  }, [writable, preview, layout])

  return (
    <PageContent>
      <PageActions
        icon={<FileIcon color='primary' />}
        title='Entry overview'
        xs={{
          right: (
            <Button
              variant='contained'
              component={Link}
              to={mainfileUrl}
              endIcon={<GoToIcon />}
            >
              Go to File
            </Button>
          ),
        }}
        md={{
          right: (
            <>
              <EntryLayoutSelector />
              {writable && (
                <>
                  <PreviewButton />
                  <EditUndo />
                  <EditRedo />
                  <EditSave />
                </>
              )}
              <Button
                variant='contained'
                component={Link}
                to={mainfileUrl}
                endIcon={<GoToIcon />}
              >
                Go to File
              </Button>
            </>
          ),
        }}
      />
      {pageContent}
    </PageContent>
  )
}
