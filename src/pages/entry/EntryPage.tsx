import {useSuspenseQuery} from '@tanstack/react-query'
import {Outlet, useParams, useSearch} from '@tanstack/react-router'
import {useCallback, useEffect, useState} from 'react'

import {getEntryQuery} from '../../api/queries'
import useApi from '../../api/useApi'
import {
  AccountTreeIcon,
  ArchiveIcon,
  FormatListBulletedIcon,
  LogIcon,
} from '../../components/misc/icons'
import useSelect from '../../components/navigation/useSelect'
import Page from '../../components/page/Page'
import {PageHeader} from '../../components/page/PageHeader'
import PageTabs, {PageTab} from '../../components/page/PageTabs'
import {getMatchingLayouts, useLayouts} from '../../hooks/useLayout'
import {EntryContextProps, entryContext} from '../entry/EntryContext'

export default function EntryPage() {
  const api = useApi()
  const {appPath, entryId, projectId} = useParams({strict: false})
  const {data} = useSuspenseQuery(getEntryQuery(api!, entryId!))
  const resource = appPath ? 'apps' : 'projects'
  const resourceId = appPath || `${projectId}/entries`
  const {preview} = useSearch({strict: false})
  const basePath = `/${resource}/${resourceId}/${entryId}`
  const archivePath = `${basePath}/archive`
  const logsPath = `${basePath}/logs`
  const connectivityPath = `${basePath}/connectivity`
  const {pageVariant} = useSelect()
  const layouts = useLayouts()
  const [entryContextData, setEntryContextData] = useState<EntryContextProps>()

  // For setting the layout value
  const setLayout = useCallback((id: string) => {
    setEntryContextData((old) => {
      if (!old) return old
      const newLayout = old.matchingLayouts.find((layout) => layout.id === id)
      if (!newLayout) return old
      return {
        ...old,
        layout: newLayout,
      }
    })
  }, [])

  useEffect(() => {
    const matchingLayouts = getMatchingLayouts(layouts, data)
    setEntryContextData({
      index: data,
      layout: matchingLayouts[0],
      matchingLayouts: matchingLayouts,
      setLayout,
      layouts: layouts,
      preview: preview as boolean,
    })
  }, [layouts, setLayout, preview, data])

  // The page is only rendered once we have the entry context data. As this is a fast
  // operation, we don't need loading screens etc.
  if (!entryContextData) return null

  return (
    <Page variant={pageVariant}>
      <entryContext.Provider value={entryContextData}>
        <PageHeader value={data.entry_type as string} label='Entry type' />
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
            icon={<AccountTreeIcon />}
          />
        </PageTabs>
        <Outlet />
      </entryContext.Provider>
    </Page>
  )
}
