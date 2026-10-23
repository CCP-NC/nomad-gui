import {Skeleton, Stack} from '@mui/material'
import {useQuery} from '@tanstack/react-query'
import type {UseQueryOptions} from '@tanstack/react-query'
import {Outlet, useLocation, useParams, useSearch} from '@tanstack/react-router'
import {ReactNode, useCallback, useMemo, useState} from 'react'

import {
  ServerLayoutQueryData,
  getEntryOptions,
  getEntryWithServerLayoutOptions,
} from '../../api/queries'
import useApi from '../../api/useApi'
import ErrorMessage from '../../components/app/ErrorMessage'
import {
  ArchiveIcon,
  FormatListBulletedIcon,
  LogIcon,
  PolylineIcon,
} from '../../components/misc/icons'
import Page from '../../components/page/Page'
import {PageContent} from '../../components/page/PageContent'
import {
  PageHeader,
  PageHeaderValueTitle,
} from '../../components/page/PageHeader'
import PageTabs, {PageTab} from '../../components/page/PageTabs'
import PageTransition from '../../components/page/PageTransition'
import {isServerLayoutModeEnabled, useEntryLayouts} from '../../hooks/useLayout'
import {useWarmCollectedSections} from '../../hooks/useWarmCollectedSections'
import {EntryMetadataResponse} from '../../models/graphResponseModels'
import {EntryLayoutState} from '../../models/layoutModels'
import {EntryContextProps, entryContext} from '../entry/EntryContext'
import EntryArchiveLoading from './EntryArchiveLoading'
import EntryFileActions from './EntryFileActions'

type EntryPageData = EntryMetadataResponse & EntryLayoutState
type EntryQueryData = EntryMetadataResponse | ServerLayoutQueryData

export const ENTRY_PAGE_PENDING_MS = 300
export const ENTRY_PAGE_PENDING_MIN_MS = 250

function EntryPageTabs({basePath}: {basePath: string}) {
  return (
    <PageTabs>
      <PageTab
        href={basePath}
        label='Overview'
        preserveSearch
        icon={<FormatListBulletedIcon />}
      />
      <PageTab
        href={`${basePath}/archive`}
        label='Archive'
        preserveSearch
        icon={<ArchiveIcon />}
      />
      <PageTab
        href={`${basePath}/logs`}
        label='Logs'
        icon={<LogIcon />}
        preserveSearch
      />
      <PageTab
        href={`${basePath}/connectivity`}
        label='Connectivity'
        preserveSearch
        icon={<PolylineIcon />}
      />
    </PageTabs>
  )
}

// On archive paths, show the archive layout: the router may keep this
// pending component until the archive has loaded.
export function EntryPageLoading({basePath}: {basePath: string}) {
  const pathname = useLocation({select: (location) => location.pathname})
  const archivePath = `${basePath}/archive`
  const isArchive =
    pathname === archivePath || pathname.startsWith(`${archivePath}/`)
  return (
    <Page sx={{scrollbarGutter: 'stable'}}>
      <PageHeader
        title={<Skeleton width={240} height={56} />}
        sx={{borderBottomWidth: {xs: 0, sm: 1}}}
      />
      <EntryPageTabs basePath={basePath} />
      {isArchive ? (
        <EntryArchiveLoading />
      ) : (
        <PageContent>
          <Stack spacing={2} sx={{py: 2}}>
            <Skeleton width={180} height={40} />
            <Skeleton variant='rounded' height={320} />
          </Stack>
        </PageContent>
      )}
    </Page>
  )
}

function EntryPageError({error}: {error: Error}) {
  return (
    <Page>
      <PageContent sx={{py: 3}}>
        <ErrorMessage error={error} />
      </PageContent>
    </Page>
  )
}

export default function EntryPage() {
  const api = useApi()
  const {datasetId, appPath, entryId, projectId} = useParams({strict: false})
  const useServerLayouts = isServerLayoutModeEnabled()
  const entryQuery = useServerLayouts
    ? getEntryWithServerLayoutOptions(api, entryId!)
    : getEntryOptions(api, entryId!)
  const {data: queryData, error: queryError} = useQuery(
    entryQuery as unknown as UseQueryOptions<EntryQueryData>,
  )
  const resource = datasetId ? 'datasets' : appPath ? 'apps' : 'projects'
  const resourceId = datasetId || appPath || `${projectId}/entries`
  const basePath = `/${resource}/${resourceId}/${entryId}`

  if (!queryData && queryError) {
    return <EntryPageError error={queryError} />
  }
  if (!queryData) {
    return <EntryPageLoading basePath={basePath} />
  }

  return (
    <LoadedEntryPage
      basePath={basePath}
      entryData={
        (useServerLayouts
          ? (queryData as ServerLayoutQueryData).entry
          : queryData) as EntryPageData
      }
    />
  )
}

function LoadedEntryPage({
  basePath,
  entryData,
}: {
  basePath: string
  entryData: EntryPageData
}) {
  const {preview} = useSearch({strict: false})
  const {pathname} = useLocation()
  const [selectedLayoutId, setSelectedLayoutId] = useState<string>()
  const isOverview = pathname === basePath || pathname === `${basePath}/`
  const animateEntry = isOverview

  const {matchingLayouts, isLoading, error} = useEntryLayouts(entryData)

  const currentLayout = useMemo(() => {
    const selected = selectedLayoutId
      ? matchingLayouts.find((layout) => layout.id === selectedLayoutId)
      : undefined
    return selected ?? matchingLayouts[0]
  }, [matchingLayouts, selectedLayoutId])

  const setLayout = useCallback((id: string) => setSelectedLayoutId(id), [])
  useWarmCollectedSections(!isLoading && !error && currentLayout != null)

  if (isLoading) return null
  if (error) {
    throw error
  }
  if (!currentLayout) return null

  const entryContextData: EntryContextProps = {
    index: entryData,
    layout: currentLayout,
    matchingLayouts,
    setLayout,
    defaultLayoutId: entryData.default_layout_id,
    defaultArchiveRequest: entryData.resolved_archive_request,
    preview: preview as boolean,
  }

  return (
    <Page sx={{scrollbarGutter: 'stable'}}>
      <entryContext.Provider value={entryContextData}>
        <PageTransition key={basePath} animate={animateEntry}>
          <PageHeader
            sx={{borderBottomWidth: {xs: 0, sm: 1}}}
            actions={
              !!entryData.upload_id &&
              !!entryData.mainfile && (
                <EntryFileActions
                  to={`/projects/${entryData.upload_id}/files/${entryData.mainfile}`}
                />
              )
            }
            title={
              <PageHeaderValueTitle
                label='Entry type'
                value={entryData.entry_type as string}
                mt={0}
              />
            }
          />
          <EntryPageTabs basePath={basePath} />
          <Outlet />
        </PageTransition>
      </entryContext.Provider>
    </Page>
  )
}
