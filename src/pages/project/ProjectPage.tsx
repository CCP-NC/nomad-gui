import {Divider} from '@mui/material'
import {useSuspenseQuery} from '@tanstack/react-query'
import {Link, useLocation} from '@tanstack/react-router'
import {useEffect} from 'react'

import {getProjectQuery} from '../../api/queries'
import useApi from '../../api/useApi'
import Nav from '../../components/navigation/Nav'
import NavItem from '../../components/navigation/NavItem'
import RecentNav from '../../components/navigation/RecentNav'
import useSelect from '../../components/navigation/useSelect'
import Page from '../../components/page/Page'
import {KeepAliveOutlet} from '../../components/routing/KeepAliveOutlet'
import {useReload} from '../../components/routing/useReload'
import useAuth from '../../hooks/useAuth'
import {Route as projectRoute} from '../../routes/projects/$projectId'
import UnsavedChangesNav from '../entry/UnsavedChangesNav'
import ProjectAccessNavAbout from './ProjectAccessNavAbout'
import ProjectNavAbout from './ProjectNavAbout'
import ProjectProcessingNavAbout from './ProjectProcessingNavAbout'

export default function ProjectPage() {
  const {user} = useAuth()
  const api = useApi()
  const reload = useReload()
  const {isPage, pageVariant, navigateToEntry} = useSelect()
  const {projectId} = projectRoute.useParams()
  const {data} = useSuspenseQuery(getProjectQuery(api!, projectId))
  const {main_author, process_status} = data
  const location = useLocation()
  const currentPath = location.pathname
  const basePath = `/projects/${projectId}`
  const entriesPath = `${basePath}/entries`
  const filesPath = `${basePath}/files`
  const settingsPath = `${basePath}/settings`
  const isOverview = currentPath === basePath || currentPath === `${basePath}/`
  const isFiles = currentPath.startsWith(filesPath)
  const isEntries = currentPath.startsWith(entriesPath)
  const isSettings = currentPath.startsWith(settingsPath)
  const isOwner = user?.profile?.sub == main_author?.user_id

  // Poll the project project data if the project is still processing
  useEffect(() => {
    if (process_status === 'PENDING') {
      const intervalId = setInterval(() => {
        reload(['project', projectId])
      }, 2000)
      return () => clearInterval(intervalId)
    }
  }, [process_status, projectId, reload])

  return (
    <Page
      variant={pageVariant}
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
              label='files'
              selected={isFiles}
              highlighted={isFiles}
              component={Link}
              to={filesPath}
            />
            {(isPage || navigateToEntry) && (
              <NavItem
                label='entries'
                selected={isEntries}
                highlighted={isEntries}
                component={Link}
                to={entriesPath}
              />
            )}
            {isPage && isOwner && (
              <NavItem
                label='settings'
                selected={isSettings}
                highlighted={isSettings}
                component={Link}
                to={settingsPath}
              />
            )}
          </NavItem>
          {(isPage || navigateToEntry) && (
            <>
              <Divider />
              <RecentNav
                label='Recently viewed entries'
                scope={'project'}
                storageKey={projectId as string}
              />
            </>
          )}
          <ProjectNavAbout project={data} />
          <Divider />
          <ProjectProcessingNavAbout project={data} />
          <Divider />
          <ProjectAccessNavAbout project={data} />
          <UnsavedChangesNav projectId={projectId} />
        </Nav>
      }
    >
      <KeepAliveOutlet />
    </Page>
  )
}
