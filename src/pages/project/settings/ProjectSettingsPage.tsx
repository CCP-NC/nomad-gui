import {Box} from '@mui/system'
import {useSuspenseQuery} from '@tanstack/react-query'
import {Outlet} from '@tanstack/react-router'

import {getProjectQuery} from '../../../api/queries'
import useApi from '../../../api/useApi'
import ErrorMessage from '../../../components/app/ErrorMessage'
import {
  DeleteIcon,
  GroupIcon,
  InfoIcon,
  PublishIcon,
  TransferIcon,
  VisibleIcon,
} from '../../../components/misc/icons'
import {PageContent} from '../../../components/page/PageContent'
import PageTree, {PageTreeItem} from '../../../components/page/PageTree'
import useAuth from '../../../hooks/useAuth'
import {Route as projectRoute} from '../../../routes/projects/$projectId'

export default function ProjectSettingsPage() {
  const api = useApi()
  const {projectId} = projectRoute.useParams()
  const {data} = useSuspenseQuery(getProjectQuery(api!, projectId))
  const {user} = useAuth()

  const {main_author} = data
  const basePath = `/projects/${projectId}/settings`
  const accessPath = `${basePath}/collaborators`
  const visibilityPath = `${basePath}/visibility`
  const archivePath = `${basePath}/archive`
  const transferPath = `${basePath}/transfer`
  const deletePath = `${basePath}/delete`

  if (
    !user?.profile?.sub ||
    !main_author?.user_id ||
    user?.profile?.sub != main_author?.user_id
  ) {
    return <ErrorMessage error={new Error('Page not found')} />
  }

  return (
    <PageContent>
      <Box sx={{display: 'flex', gap: 2, justifyContent: 'flex-start'}}>
        <Box sx={{mt: 1.5}}>
          <PageTree width={240} defaultExpandedItems={['settings']}>
            <PageTreeItem
              icon={<InfoIcon />}
              itemId='info'
              href={basePath}
              label='Project Info'
            />
            <PageTreeItem
              icon={<GroupIcon />}
              itemId='access'
              href={accessPath}
              label='Collaborators'
            />
            <PageTreeItem
              icon={<VisibleIcon />}
              itemId='visibility'
              href={visibilityPath}
              label='Visibility'
            />
            <PageTreeItem
              icon={<PublishIcon />}
              itemId='archive'
              href={archivePath}
              label='Archive'
            />
            <PageTreeItem
              icon={<TransferIcon />}
              itemId='transfer'
              href={transferPath}
              label='Transfer'
            />
            <PageTreeItem
              icon={<DeleteIcon />}
              itemId='delete'
              href={deletePath}
              label='Delete'
            />
          </PageTree>
        </Box>
        <Box flexGrow={1}>
          <Outlet />
        </Box>
      </Box>
    </PageContent>
  )
}
