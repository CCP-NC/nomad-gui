import {Divider} from '@mui/material'
import {useSuspenseQuery} from '@tanstack/react-query'
import {
  Link,
  Outlet,
  useLocation,
  useParams,
  useSearch,
} from '@tanstack/react-router'
import {useCallback, useEffect, useState} from 'react'

import Nav from '../../components/navigation/Nav'
import NavItem from '../../components/navigation/NavItem'
import useSelect from '../../components/navigation/useSelect'
import Page from '../../components/page/Page'
import useApi from '../../hooks/useApi'
import {getMatchingLayouts, useLayouts} from '../../hooks/useLayout'
import {DatasetResponse} from '../../models/graphResponseModels'
import {getEntryQuery} from '../../queries/queries'
import DatasetsNavAbout from '../dataset/DatasetsNavAbout'
import {EntryContextProps, entryContext} from '../entry/EntryContext'
import ProjectAccessNavAbout from '../project/ProjectAccessNavAbout'
import ProjectNavAbout from '../project/ProjectNavAbout'
import {EntryNavAbout} from './EntryNavAbout'
import EntryProcessingNavAbout from './EntryProcessingNavAbout'

export default function EntryPage() {
  const api = useApi()
  const {appPath, entryId, projectId} = useParams({strict: false})
  const {data} = useSuspenseQuery(getEntryQuery(api!, entryId!))
  const resource = appPath ? 'apps' : 'projects'
  const resourceId = appPath || `${projectId}/entries`
  const {preview} = useSearch({strict: false})
  const location = useLocation()
  const currentPath = location.pathname
  const basePath = `/${resource}/${resourceId}/${entryId}`
  const isOverview = currentPath === basePath
  const archivePath = `${basePath}/archive`
  const isArchive = currentPath.startsWith(archivePath)
  const logsPath = `${basePath}/logs`
  const isLogs = currentPath.startsWith(logsPath)
  const {pageVariant, isPage} = useSelect()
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
  const index = entryContextData.index

  return (
    <Page
      variant={pageVariant}
      maxWidth='1400px'
      navigation={
        <Nav>
          <NavItem container expandable expanded sx={{mx: 1}}>
            {isPage && (
              <NavItem
                label='overview'
                selected={isOverview}
                highlighted={isOverview}
                component={Link}
                to={basePath}
              />
            )}
            <NavItem
              label='archive'
              selected={isArchive}
              highlighted={isArchive}
              component={Link}
              to={archivePath}
            />
            <NavItem
              label='logs'
              selected={isLogs}
              highlighted={isLogs}
              component={Link}
              to={logsPath}
            />
          </NavItem>
          <Divider />
          <EntryNavAbout entry={index} />
          <Divider />
          <EntryProcessingNavAbout entry={index} />
          <Divider />
          <ProjectAccessNavAbout
            project={{
              published: index.published as boolean,
              with_embargo: index.with_embargo as boolean,
            }}
          />
          <Divider />
          <ProjectNavAbout
            project={{
              upload_id: index.upload_id as string,
              upload_name: index.upload_name as string,
              upload_create_time: index.upload_create_time as string,
              process_status: index.process_status as string,
            }}
          />
          {(index.datasets as DatasetResponse[])?.length ? (
            <>
              <Divider />
              <DatasetsNavAbout
                datasets={index.datasets as DatasetResponse[]}
              />
            </>
          ) : null}
        </Nav>
      }
    >
      <entryContext.Provider value={entryContextData}>
        <Outlet />
      </entryContext.Provider>
    </Page>
  )
}
