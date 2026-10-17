import {Alert, Box, Button, Card, CardContent} from '@mui/material'
import {useSuspenseQuery} from '@tanstack/react-query'
import {Link, useParams, useSearch} from '@tanstack/react-router'
import {useEffect, useMemo, useRef, useState} from 'react'

import {Api} from '../../api/ApiContext'
import {
  applyServerLayoutGraphResponse,
  createAutoLayoutArchiveRequest,
  getSchemaPackageOptions,
} from '../../api/queries'
import useApi from '../../api/useApi'
import ErrorMessage from '../../components/app/ErrorMessage'
import {EditProvider} from '../../components/archive/EditProvider'
import EditRedo from '../../components/archive/EditRedo'
import EditSave from '../../components/archive/EditSave'
import EditUndo from '../../components/archive/EditUndo'
import PreviewButton, {
  PreviewMenuItem,
} from '../../components/archive/PreviewButton'
import {SchemaDrawerProvider} from '../../components/archive/SchemaDrawerContext'
import SchemaPackageView from '../../components/archive/SchemaPackageView'
import {isSchemaPackageValue} from '../../components/archive/SchemaPackageView.utils'
import useArchive, {
  Archive,
  requestArchiveData,
} from '../../components/archive/useArchive'
import {CardHeader} from '../../components/cards/CardHeader'
import {calculateRequestFromLayout} from '../../components/editor/utils'
import {LayoutItem} from '../../components/layout/Layout'
import ErrorBoundary from '../../components/misc/ErrorBoundary'
import {FileIcon, GoToIcon} from '../../components/misc/icons'
import SkipLink from '../../components/navigation/SkipLink'
import {PageActions} from '../../components/page/PageActions'
import {PageContent} from '../../components/page/PageContent'
import {isServerLayoutModeEnabled} from '../../hooks/useLayout'
import {usePermissions} from '../../hooks/usePermissions'
import {GraphRequest, MSectionRequest} from '../../models/graphRequestModels'
import {EntryResponse, MSectionResponse} from '../../models/graphResponseModels'
import {PermissionsData} from '../../utils/permissions'
import useEntry from './EntryContext'
import EntryDataEditor from './EntryDataEditor'
import EntryDetailsPanel from './EntryDetailsPanel'
import EntryLayoutSelector, {EntryLayoutMenuItems} from './EntryLayoutSelector'
import TechnicalViewToggle, {TechnicalViewMenuItem} from './TechnicalViewToggle'
import useTechnicalViewToggle from './useTechnicalViewToggle'

/**
 * Fetches the archive data for the given entry and applies it to the archive.
 * Kept outside the component, because the React Compiler does not support
 * conditionals or optional chaining within try/catch blocks.
 */
async function fetchEntryArchive(
  api: Api,
  archive: Archive,
  entryId: string,
  request: GraphRequest,
  archiveRequest: MSectionRequest,
  useServerLayouts: boolean,
) {
  // not a response from before a save
  const response = await requestArchiveData(archive, () => api.graph(request))
  if (useServerLayouts) {
    applyServerLayoutGraphResponse(entryId, response, archiveRequest, archive)
  } else {
    const entryResponse = response.entries?.[entryId] as EntryResponse
    const rawEntryResponse = response.source?.entries?.[
      entryId
    ] as EntryResponse
    const rawArchiveResponse = rawEntryResponse?.archive as
      MSectionResponse | undefined
    archive.startUpdate(archiveRequest)
    archive.commitUpdate(
      entryResponse.archive as MSectionResponse,
      response,
      rawArchiveResponse,
    )
  }
}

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

    // FIXME: Temporarily use front-end layouts for materials while the layout is being
    // developed.
    if (useServerLayouts && layoutId !== 'material') {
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
        await fetchEntryArchive(
          api,
          archive,
          entryId,
          request,
          archiveRequest,
          useServerLayouts,
        )
      } catch (e) {
        setError(e as Error)
        archive.abortUpdate()
      }
      isFetchingRef.current = false
      setIsFetching(false)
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

function isSchemaPackageEntry(index: unknown) {
  const entryIndex = index as {
    entry_type?: unknown
    quantities?: unknown
  }
  return (
    entryIndex.entry_type === 'Schema' ||
    (Array.isArray(entryIndex.quantities) &&
      entryIndex.quantities.includes('definitions'))
  )
}

function EntrySchemaPackageOverview() {
  const api = useApi()
  const {entryId} = useParams({strict: false}) as {entryId: string}
  const {data: schemaPackage} = useSuspenseQuery(
    getSchemaPackageOptions(api!, entryId),
  )
  const value = schemaPackage?.definitions

  if (!isSchemaPackageValue(value)) {
    return <Alert severity='info'>No schema definitions to display.</Alert>
  }

  return (
    <Card sx={{width: '100%'}}>
      <CardHeader title='Schema definitions' />
      <CardContent>
        <SchemaPackageView value={value} />
      </CardContent>
    </Card>
  )
}

export default function EntryOverview() {
  const {preview} = useSearch({strict: false})
  const {index, layout, defaultLayoutId, defaultArchiveRequest} = useEntry()
  const useServerLayouts = isServerLayoutModeEnabled()
  const {technicalView, onTechnicalViewToggle} = useTechnicalViewToggle()
  const {canWrite} = usePermissions(index as unknown as PermissionsData)
  const mainfileUrl = `/projects/${index.upload_id}/files/${index.mainfile}`
  const writable = canWrite && index.parser_name === 'parsers/archive'
  const schemaPackageEntry = isSchemaPackageEntry(index)

  // This memo is an optimization to avoid re-rendering the entire EntryOverviewEditor
  // after usePage causes a scroll event triggered rerender that only effects the page
  // title.
  const pageContent = useMemo(() => {
    return (
      <>
        {schemaPackageEntry ? (
          <EntrySchemaPackageOverview />
        ) : layout.overview?.children?.length === 0 ? (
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
    schemaPackageEntry,
    writable,
    preview,
    layout,
    defaultLayoutId,
    defaultArchiveRequest,
    useServerLayouts,
    technicalView,
  ])

  return (
    <SchemaDrawerProvider>
      <PageContent>
        <SkipLink targetId='entry-content'>Skip to entry content</SkipLink>
        <Box
          sx={{
            alignItems: 'flex-start',
            display: 'flex',
            flexDirection: {xs: 'column', lg: 'row'},
            gap: 3,
          }}
        >
          <Box sx={{flex: 1, minWidth: 0, width: '100%'}}>
            <EditProvider enabled={writable}>
              <PageActions
                sx={{minHeight: 48}}
                icon={<FileIcon />}
                title='Entry overview'
                xs={{
                  right: (
                    <>
                      {writable && (
                        <>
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
                  menu: (
                    <>
                      <EntryLayoutMenuItems />
                      <TechnicalViewMenuItem
                        technicalView={technicalView}
                        onToggle={onTechnicalViewToggle}
                      />
                      {writable && <PreviewMenuItem />}
                    </>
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
            </EditProvider>
            <Box id='entry-content' tabIndex={-1} sx={{outline: 'none'}}>
              {pageContent}
            </Box>
          </Box>
          <EntryDetailsPanel entry={index} />
        </Box>
      </PageContent>
    </SchemaDrawerProvider>
  )
}
