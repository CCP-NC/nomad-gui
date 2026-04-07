import {useSuspenseQuery} from '@tanstack/react-query'
import {useEffect, useLayoutEffect, useState} from 'react'

import {getProjectQuery} from '../../api/queries'
import useApi from '../../api/useApi'
import {
  AppIcon,
  FileIcon,
  FormatListBulletedIcon,
  SettingsIcon,
} from '../../components/misc/icons'
import {RecentItemProps} from '../../components/navigation/RecentItems'
import useSelect from '../../components/navigation/useSelect'
import Page from '../../components/page/Page'
import {PageHeader} from '../../components/page/PageHeader'
import PageTabs, {PageTab} from '../../components/page/PageTabs'
import ProjectProcessingActions from '../../components/project/ProjectProcessingActions'
import {KeepAliveOutlet} from '../../components/routing/KeepAliveOutlet'
import useRecent from '../../components/userStorage/useUserStorageRecent'
import usePermissions from '../../hooks/usePermissions'
import {Route as projectRoute} from '../../routes/projects/$projectId'

export default function ProjectPage() {
  const api = useApi()
  const {pageVariant} = useSelect()
  const {projectId} = projectRoute.useParams()
  const [processRunning, setProcessRunning] = useState<boolean>(false)
  const {data} = useSuspenseQuery({
    ...getProjectQuery(api!, projectId, true),
    refetchInterval: processRunning ? 2000 : false,
  })
  const {canWrite} = usePermissions()
  const {
    process_status,
    upload_name,
    last_status_message,
    errors,
    warnings,
    complete_time,
    n_entries,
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

  // Set the loading state based on response
  useLayoutEffect(() => {
    setProcessRunning(process_status === 'PENDING')
  }, [process_status])

  return (
    <Page variant={pageVariant}>
      <PageHeader
        label='Project name'
        value={upload_name || projectId}
        actions={
          <ProjectProcessingActions
            processRunning={processRunning}
            processInfo={{
              process_status: process_status,
              last_status_message: last_status_message,
              errors: errors,
              warnings: warnings,
              complete_time: complete_time,
              n_entries: n_entries,
            }}
            projectId={projectId}
            disabled={!canWrite}
          />
        }
      />
      <PageTabs>
        <PageTab
          href={basePath}
          label='Overview'
          icon={<FormatListBulletedIcon />}
        />
        <PageTab href={filesPath} label='Files' icon={<FileIcon />} />
        <PageTab href={entriesPath} label='Entries' icon={<AppIcon />} />
        <PageTab href={settingsPath} label='Settings' icon={<SettingsIcon />} />
      </PageTabs>
      <KeepAliveOutlet />
    </Page>
  )
}
