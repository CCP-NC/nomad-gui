import {Skeleton, Stack} from '@mui/material'
import {useQuery} from '@tanstack/react-query'
import type {UseQueryOptions} from '@tanstack/react-query'
import {Outlet, useParams, useSearch} from '@tanstack/react-router'
import {useCallback, useMemo, useState} from 'react'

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
import useSelect from '../../components/navigation/useSelect'
import Page from '../../components/page/Page'
import {PageContent} from '../../components/page/PageContent'
import {
  PageHeader,
  PageHeaderValueTitle,
} from '../../components/page/PageHeader'
import PageTabs, {PageTab} from '../../components/page/PageTabs'
import {isServerLayoutModeEnabled, useEntryLayouts} from '../../hooks/useLayout'
import {EntryMetadataResponse} from '../../models/graphResponseModels'
import {EntryLayoutState} from '../../models/layoutModels'
import {EntryContextProps, entryContext} from '../entry/EntryContext'

type EntryPageData = EntryMetadataResponse & EntryLayoutState
type EntryQueryData = EntryMetadataResponse | ServerLayoutQueryData

function EntryPageTabs({basePath}: {basePath: string}) {
  return (
    <PageTabs>
      <PageTab
        href={basePath}
        label='Overview'
        icon={<FormatListBulletedIcon />}
      />
      <PageTab
        href={`${basePath}/archive`}
        label='Archive'
        icon={<ArchiveIcon />}
      />
      <PageTab href={`${basePath}/logs`} label='Logs' icon={<LogIcon />} />
      <PageTab
        href={`${basePath}/connectivity`}
        label='Connectivity'
        icon={<PolylineIcon />}
      />
    </PageTabs>
  )
}

function EntryPageLoading({
  basePath,
  pageVariant,
}: {
  basePath: string
  pageVariant?: 'page' | 'dialog'
}) {
  return (
    <Page variant={pageVariant}>
      <PageHeader title={<Skeleton width={240} height={56} />} />
      <EntryPageTabs basePath={basePath} />
      <PageContent>
        <Stack spacing={2} sx={{py: 2}}>
          <Skeleton width={180} height={40} />
          <Skeleton variant='rounded' height={320} />
        </Stack>
      </PageContent>
    </Page>
  )
}

function EntryPageError({
  error,
  pageVariant,
}: {
  error: Error
  pageVariant?: 'page' | 'dialog'
}) {
  return (
    <Page variant={pageVariant}>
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
  const {pageVariant} = useSelect()

  if (!queryData && queryError) {
    return <EntryPageError error={queryError} pageVariant={pageVariant} />
  }
  if (!queryData) {
    return <EntryPageLoading basePath={basePath} pageVariant={pageVariant} />
  }

  return (
    <LoadedEntryPage
      basePath={basePath}
      pageVariant={pageVariant}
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
  pageVariant,
  entryData,
}: {
  basePath: string
  pageVariant?: 'page' | 'dialog'
  entryData: EntryPageData
}) {
  const {preview} = useSearch({strict: false})
  const [selectedLayoutId, setSelectedLayoutId] = useState<string>()

  const {matchingLayouts, isLoading, error} = useEntryLayouts(entryData)

  const currentLayout = useMemo(() => {
    const selected = selectedLayoutId
      ? matchingLayouts.find((layout) => layout.id === selectedLayoutId)
      : undefined
    return selected ?? matchingLayouts[0]
  }, [matchingLayouts, selectedLayoutId])

  const setLayout = useCallback((id: string) => setSelectedLayoutId(id), [])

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
    <Page variant={pageVariant}>
      <entryContext.Provider value={entryContextData}>
        <PageHeader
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
      </entryContext.Provider>
    </Page>
  )
}
