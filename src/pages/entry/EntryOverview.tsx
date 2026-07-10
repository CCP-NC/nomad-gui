import {Alert, Button} from '@mui/material'
import {Link, useParams, useSearch} from '@tanstack/react-router'
import {useEffect, useMemo, useRef, useState} from 'react'

import {
  applyServerLayoutGraphResponse,
  createAutoLayoutArchiveRequest,
} from '../../api/queries'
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
import {isServerLayoutModeEnabled} from '../../hooks/useLayout'
import {useUserGroups} from '../../hooks/useUserGroups'
import {GraphRequest, MSectionRequest} from '../../models/graphRequestModels'
import {EntryResponse, MSectionResponse} from '../../models/graphResponseModels'
import {PermissionsData, getPermissions} from '../../utils/permissions'
import useEntry from './EntryContext'
import EntryDataEditor from './EntryDataEditor'
import EntryLayoutSelector from './EntryLayoutSelector'
import TechnicalViewToggle from './TechnicalViewToggle'
import useTechnicalViewToggle from './useTechnicalViewToggle'

function EntryOverviewEditor({
  layout,
  layoutId,
  defaultLayoutId,
  defaultArchiveRequest,
  useServerLayouts,
  writable,
  technicalView,
}: {
  layout: LayoutItem
  layoutId: string
  defaultLayoutId?: string
  defaultArchiveRequest?: MSectionRequest
  useServerLayouts: boolean
  writable: boolean
  technicalView: boolean
}) {
  const api = useApi()
  const {entryId} = useParams({strict: false}) as {entryId: string}
  const archive = useArchive()
  const [error, setError] = useState<Error | undefined>()
  const [isFetching, setIsFetching] = useState(false)
  const isFetchingRef = useRef(false)

  // Formulate the graph request based on the layout.
  const {request, archiveRequest} = useMemo(() => {
    let archiveRequest: MSectionRequest
    if (useServerLayouts) {
      const useExplicitLayout = layoutId !== defaultLayoutId
      archiveRequest = createAutoLayoutArchiveRequest(
        useExplicitLayout
          ? {
              layoutId,
            }
          : undefined,
      )
    } else {
      archiveRequest = {}
      calculateRequestFromLayout(layout, archiveRequest)
    }
    const request: GraphRequest = {
      entries: {[entryId]: {archive: archiveRequest}},
    }
    return {request, archiveRequest}
  }, [defaultLayoutId, entryId, layout, layoutId, useServerLayouts])

  // Determine whether the data is available
  const effectiveArchiveRequest = useMemo(() => {
    return useServerLayouts &&
      layoutId === defaultLayoutId &&
      defaultArchiveRequest
      ? defaultArchiveRequest
      : archiveRequest
  }, [
    useServerLayouts,
    layoutId,
    defaultLayoutId,
    defaultArchiveRequest,
    archiveRequest,
  ])

  const requestSatisfied = archive.hasRequestBeenMade(effectiveArchiveRequest)
  const loading = isFetching || !requestSatisfied

  // Update the archive data
  useEffect(() => {
    async function fetchData() {
      if (!api || isFetchingRef.current) return
      isFetchingRef.current = true
      setIsFetching(true)
      try {
        const response = await api.graph(request)
        if (useServerLayouts) {
          applyServerLayoutGraphResponse(
            entryId,
            response,
            archiveRequest,
            archive,
          )
        } else {
          const entryResponse = response.entries?.[entryId] as EntryResponse
          const rawEntryResponse = response.source?.entries?.[
            entryId
          ] as EntryResponse
          const rawArchiveResponse = rawEntryResponse?.archive as
            | MSectionResponse
            | undefined
          archive.startUpdate(archiveRequest)
          archive.commitUpdate(
            entryResponse.archive as MSectionResponse,
            response,
            rawArchiveResponse,
          )
        }
      } catch (e) {
        setError(e as Error)
        archive.abortUpdate()
      } finally {
        isFetchingRef.current = false
        setIsFetching(false)
      }
    }
    if (!requestSatisfied && !error) {
      fetchData()
    }
  }, [
    api,
    archive,
    archiveRequest,
    entryId,
    error,
    request,
    requestSatisfied,
    useServerLayouts,
  ])

  return (
    <ErrorBoundary>
      {error ? (
        <ErrorMessage error={error} />
      ) : (
        <EntryDataEditor
          layout={layout}
          loading={loading}
          writable={writable}
          technicalView={technicalView}
        />
      )}
    </ErrorBoundary>
  )
}

export default function EntryOverview() {
  const {preview} = useSearch({strict: false})
  const {index, layout, defaultLayoutId, defaultArchiveRequest} = useEntry()
  const useServerLayouts = isServerLayoutModeEnabled()
  const {technicalView, onTechnicalViewToggle} = useTechnicalViewToggle()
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
            layoutId={layout.id}
            defaultLayoutId={defaultLayoutId}
            defaultArchiveRequest={defaultArchiveRequest}
            useServerLayouts={useServerLayouts}
            writable={writable && !preview}
            technicalView={technicalView}
          />
        )}
      </>
    )
  }, [
    writable,
    preview,
    layout,
    defaultLayoutId,
    defaultArchiveRequest,
    useServerLayouts,
    technicalView,
  ])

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
              <TechnicalViewToggle
                technicalView={technicalView}
                onToggle={onTechnicalViewToggle}
              />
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
