import {useQueryClient, useSuspenseQuery} from '@tanstack/react-query'
import {Outlet, useParams, useSearch} from '@tanstack/react-router'
import {useEffect} from 'react'

import {getProjectQuery} from '../../api/queries'
import useApi from '../../api/useApi'
import UploadStatus from '../../components/misc/UploadStatus'
import {
  AppIcon,
  DescriptionOutlinedIcon,
  FormatListBulletedIcon,
  SettingsIcon,
} from '../../components/misc/icons'
import {RecentItemProps} from '../../components/navigation/RecentItems'
import useSelect from '../../components/navigation/useSelect'
import Page from '../../components/page/Page'
import {PageHeader} from '../../components/page/PageHeader'
import PageTabs, {PageTab} from '../../components/page/PageTabs'
import {DoiChip} from '../../components/project/DoiChip'
import ProjectProcessingActions from '../../components/project/ProjectProcessingActions'
import useRecent from '../../components/userStorage/useUserStorageRecent'
import useAuth from '../../hooks/useAuth'
import {useUserGroups} from '../../hooks/useUserGroups'
import {UploadResponse} from '../../models/graphResponseModels'
import {Route as projectRoute} from '../../routes/projects/$projectId'
import {getPermissions} from '../../utils/permissions'

export default function ProjectPage() {
  const api = useApi()
  const {pageVariant} = useSelect()
  const client = useQueryClient()
  const {projectId} = projectRoute.useParams()
  const filesRouteData = useParams({
    // This looks hardcoded but it has proper type check provided
    // by tanstack
    from: '/projects/$projectId/files/$',
    shouldThrow: false,
  })
  const search = useSearch({
    from: '/projects/$projectId/files/$',
    shouldThrow: false,
  })
  const currentFilesPath = filesRouteData?._splat || ''
  const {data} = useSuspenseQuery({
    ...getProjectQuery(api!, projectId, true),
  })

  const {user} = useAuth()
  const {userGroups} = useUserGroups()
  const permissions = getPermissions(user, userGroups, data)
  const {
    published,
    with_embargo,
    process_status,
    upload_name,
    last_status_message,
    errors,
    warnings,
    complete_time,
    n_entries,
    doi,
    processing_successful,
    processing_failed,
  } = data
  const basePath = `/projects/${projectId}`
  const filesPath = `${basePath}/files`
  const entriesPath = `${basePath}/entries`
  const settingsPath = `${basePath}/settings`

  const {add} = useRecent<RecentItemProps>('projects.recent')

  useEffect(() => {
    const name = upload_name || projectId
    add(projectId, {
      id: projectId,
      title: name,
      path: basePath,
      lastVisited: new Date(),
    })
  }, [add, projectId, upload_name, basePath])

  // Poll the project data if the project is still processing
  useEffect(() => {
    if (process_status !== 'PENDING') return

    // This variable is used to stop the polling when the component unmounts
    let active = true

    const poll = async () => {
      while (active) {
        try {
          const result = await client.fetchQuery({
            ...getProjectQuery(api, projectId, true),
            // Prevents from getting a cached result
            staleTime: 0,
          })
          const project = result.uploads?.[projectId] as UploadResponse
          client.invalidateQueries({queryKey: ['project', projectId, 'files']})
          if (project?.process_status !== 'PENDING') break
        } catch {
          break
        }
        // Wait 2s before next poll
        await new Promise((resolve) => setTimeout(resolve, 2000))
      }
    }

    poll()

    return () => {
      active = false
    }
  }, [process_status, projectId, client, api, currentFilesPath, search])

  return (
    <Page variant={pageVariant}>
      <PageHeader
        label='Project name'
        value={upload_name || projectId}
        actions={
          <>
            {doi && <DoiChip doiId={doi.id} />}
            <UploadStatus
              published={published}
              with_embargo={with_embargo}
              {...permissions}
            />
            <ProjectProcessingActions
              processRunning={process_status === 'PENDING'}
              processInfo={{
                process_status: process_status,
                last_status_message: last_status_message,
                errors: errors,
                warnings: warnings,
                complete_time: complete_time,
                n_entries: n_entries,
                processing_successful: processing_successful,
                processing_failed: processing_failed,
              }}
              projectId={projectId}
              disabled={!permissions.canWrite}
            />
          </>
        }
      />
      <PageTabs>
        <PageTab
          href={basePath}
          label='Overview'
          icon={<FormatListBulletedIcon />}
        />
        <PageTab
          href={filesPath}
          label='Files'
          icon={<DescriptionOutlinedIcon />}
        />
        <PageTab href={entriesPath} label='Entries' icon={<AppIcon />} />
        <PageTab href={settingsPath} label='Settings' icon={<SettingsIcon />} />
      </PageTabs>
      <Outlet />
    </Page>
  )
}
