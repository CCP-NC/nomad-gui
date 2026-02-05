import {useSuspenseQuery} from '@tanstack/react-query'
import {useEffect} from 'react'

import {getProjectQuery} from '../../api/queries'
import useApi from '../../api/useApi'
import {
  AppIcon,
  FormatListBulletedIcon,
  SettingsIcon,
} from '../../components/misc/icons'
import useSelect from '../../components/navigation/useSelect'
import Page from '../../components/page/Page'
import {PageHeader} from '../../components/page/PageHeader'
import PageTabs, {PageTab} from '../../components/page/PageTabs'
import {KeepAliveOutlet} from '../../components/routing/KeepAliveOutlet'
import {useReload} from '../../components/routing/useReload'
import usePermissions from '../../hooks/usePermissions'
import {Route as projectRoute} from '../../routes/projects/$projectId'
import ProjectProcessingActions from './ProjectProcessingActions'

export default function ProjectPage() {
  const api = useApi()
  const reload = useReload()
  const {pageVariant} = useSelect()
  const {projectId} = projectRoute.useParams()
  const {data} = useSuspenseQuery(getProjectQuery(api!, projectId))
  const {canWrite} = usePermissions()
  const {process_status, upload_name, process_running} = data
  const basePath = `/projects/${projectId}`
  const entriesPath = `${basePath}/entries`
  const settingsPath = `${basePath}/settings`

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
    <Page variant={pageVariant}>
      <PageHeader
        label='Project name'
        value={upload_name || projectId}
        actions={
          <ProjectProcessingActions
            processRunning={process_running!}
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
        <PageTab href={entriesPath} label='Entries' icon={<AppIcon />} />
        <PageTab href={settingsPath} label='Settings' icon={<SettingsIcon />} />
      </PageTabs>
      <KeepAliveOutlet />
    </Page>
  )
}
