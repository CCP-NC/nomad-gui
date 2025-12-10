import {Divider} from '@mui/material'
import {useEffect, useMemo} from 'react'

import Nav from '../../components/navigation/Nav'
import NavItem from '../../components/navigation/NavItem'
import RecentNav, {RecentPage} from '../../components/navigation/RecentNav'
import useSelect from '../../components/navigation/useSelect'
import Page from '../../components/page/Page'
import Link from '../../components/routing/Link'
import Outlet from '../../components/routing/Outlet'
import useRoute from '../../components/routing/useRoute'
import useRouteData from '../../components/routing/useRouteData'
import useAuth from '../../hooks/useAuth'
import useRecent from '../../hooks/useRecent'
import {JSONObject} from '../../utils/types'
import UnsavedChangesNav from '../entry/UnsavedChangesNav'
import ProjectAccessNavAbout from './ProjectAccessNavAbout'
import ProjectFilesNav from './ProjectFilesNav'
import ProjectNavAbout from './ProjectNavAbout'
import ProjectProcessingNavAbout from './ProjectProcessingNavAbout'
import projectRoute from './projectRoute'

export default function ProjectPage() {
  const {fullMatch, index, url, reload} = useRoute()
  const leafPath = fullMatch[index + 1]?.path
  const tab = leafPath === '' ? 'overview' : leafPath
  const project = useRouteData(projectRoute)
  const process_status = project.process_status
  const {upload_id: projectId, upload_name: projectName, main_author} = project
  const {isPage, pageVariant, entity, navigateToEntry} = useSelect()
  const {user} = useAuth()

  useRecent<RecentPage>(
    'global',
    'projects',
    useMemo(
      () => ({
        [projectId as string]: {
          url: url(),
          selectUrl: url({path: 'files'}),
          id: projectId as string,
          name: projectName as string,
          lastVisited: new Date(),
        },
      }),
      [projectId, projectName, url],
    ),
  )

  const isOwner = user?.profile?.sub == main_author?.user_id
  // Poll the project project data if the project is still processing
  useEffect(() => {
    if (process_status === 'PENDING') {
      const intervalId = setInterval(() => {
        reload()
      }, 1000)

      return () => clearInterval(intervalId)
    }
  }, [process_status, reload])

  return (
    <Page
      variant={pageVariant}
      navigation={
        <Nav>
          <NavItem container expandable expanded sx={{mx: 1}}>
            {isPage && (
              <NavItem
                label='overview'
                selected={tab === 'overview'}
                highlighted={tab === 'overview'}
                component={Link}
                to={url({path: ''})}
              />
            )}
            <ProjectFilesNav
              expanded={tab !== 'files' ? false : undefined}
              selected={tab === 'files'}
              getChildProps={(data, key) => {
                if (entity === 'directory') {
                  return {disabled: (data[key] as JSONObject).m_is === 'File'}
                }
                return {}
              }}
            />
            {(isPage || navigateToEntry) && (
              <NavItem
                label='entries'
                selected={tab === 'entries'}
                highlighted={tab === 'entries'}
                component={Link}
                to={url({path: 'entries'})}
              />
            )}
            {isPage && isOwner && (
              <NavItem
                label='settings'
                selected={tab === 'settings'}
                highlighted={tab === 'settings'}
                component={Link}
                to={url({path: 'settings'})}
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
          <ProjectNavAbout project={project} />
          <Divider />
          <ProjectProcessingNavAbout project={project} />
          <Divider />
          <ProjectAccessNavAbout project={project} />
          <UnsavedChangesNav projectId={projectId} />
        </Nav>
      }
    >
      <Outlet />
    </Page>
  )
}
