import {useSuspenseQuery} from '@tanstack/react-query'
import {Outlet, useParams, useSearch} from '@tanstack/react-router'
import {useCallback, useMemo, useState} from 'react'

import {getEntryOptions} from '../../api/queries'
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
import {getMatchingLayouts, useLayouts} from '../../hooks/useLayout'
import {EntryContextProps, entryContext} from '../entry/EntryContext'

export default function EntryPage() {
  const api = useApi()
  const {appPath, entryId, projectId} = useParams({strict: false})
  const {data} = useSuspenseQuery(getEntryOptions(api!, entryId!))
  const resource = appPath ? 'apps' : 'projects'
  const resourceId = appPath || `${projectId}/entries`
  const {preview} = useSearch({strict: false})
  const basePath = `/${resource}/${resourceId}/${entryId}`
  const archivePath = `${basePath}/archive`
  const logsPath = `${basePath}/logs`
  const connectivityPath = `${basePath}/connectivity`
  const {pageVariant} = useSelect()
  const layouts = useLayouts()
  const [selectedLayoutId, setSelectedLayoutId] = useState<string>()
  const setLayout = useCallback((id: string) => setSelectedLayoutId(id), [])

  const matchingLayouts = useMemo(
    () => getMatchingLayouts(layouts, data),
    [layouts, data],
  )

  const currentLayout = useMemo(() => {
    const selected = selectedLayoutId
      ? matchingLayouts.find((layout) => layout.id === selectedLayoutId)
      : undefined
    return selected ?? matchingLayouts[0]
  }, [matchingLayouts, selectedLayoutId])

  const entryContextData = useMemo<EntryContextProps>(
    () => ({
      index: data,
      layout: currentLayout,
      matchingLayouts,
      setLayout,
      layouts,
      preview: preview as boolean,
    }),
    [data, currentLayout, matchingLayouts, setLayout, layouts, preview],
  )

  return (
    <Page variant={pageVariant}>
      <entryContext.Provider value={entryContextData}>
        <PageHeader
          title={
            <PageHeaderValueTitle
              label='Entry type'
              value={data.entry_type as string}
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
