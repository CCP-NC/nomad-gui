import {useSuspenseQuery} from '@tanstack/react-query'
import type {UseSuspenseQueryOptions} from '@tanstack/react-query'
import {Outlet, useParams, useSearch} from '@tanstack/react-router'
import {useCallback, useMemo, useState} from 'react'

import {
  ServerLayoutQueryData,
  getEntryOptions,
  getEntryWithServerLayoutOptions,
} from '../../api/queries'
import useApi from '../../api/useApi'
import {
  ArchiveIcon,
  FormatListBulletedIcon,
  LogIcon,
  PolylineIcon,
} from '../../components/misc/icons'
import useSelect from '../../components/navigation/useSelect'
import Page from '../../components/page/Page'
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

export default function EntryPage() {
  const api = useApi()
  const {appPath, entryId, projectId} = useParams({strict: false})
  const useServerLayouts = isServerLayoutModeEnabled()
  const entryQuery = useServerLayouts
    ? getEntryWithServerLayoutOptions(api, entryId!)
    : getEntryOptions(api, entryId!)
  const {data: queryData} = useSuspenseQuery(
    entryQuery as unknown as UseSuspenseQueryOptions<
      EntryMetadataResponse | ServerLayoutQueryData
    >,
  )
  const resource = appPath ? 'apps' : 'projects'
  const resourceId = appPath || `${projectId}/entries`
  const {preview} = useSearch({strict: false})
  const basePath = `/${resource}/${resourceId}/${entryId}`
  const archivePath = `${basePath}/archive`
  const logsPath = `${basePath}/logs`
  const connectivityPath = `${basePath}/connectivity`
  const {pageVariant} = useSelect()
  const [selectedLayoutId, setSelectedLayoutId] = useState<string>()

  const entryData = (
    useServerLayouts ? (queryData as ServerLayoutQueryData).entry : queryData
  ) as EntryPageData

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
        <PageTabs>
          <PageTab
            href={basePath}
            label='Overview'
            icon={<FormatListBulletedIcon />}
          />
          <PageTab href={archivePath} label='Archive' icon={<ArchiveIcon />} />
          <PageTab href={logsPath} label='Logs' icon={<LogIcon />} />
          <PageTab
            href={connectivityPath}
            label='Connectivity'
            icon={<PolylineIcon />}
          />
        </PageTabs>
        <Outlet />
      </entryContext.Provider>
    </Page>
  )
}
