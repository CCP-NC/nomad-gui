import {Box} from '@mui/system'
import {useSuspenseQuery} from '@tanstack/react-query'
import {Outlet} from '@tanstack/react-router'

import {getProjectOptions} from '../../../api/queries'
import useApi from '../../../api/useApi'
import ErrorMessage from '../../../components/app/ErrorMessage'
import {GroupIcon, InfoIcon, VisibleIcon} from '../../../components/misc/icons'
import {PageContent} from '../../../components/page/PageContent'
import PageTree, {PageTreeItem} from '../../../components/page/PageTree'
import useAuth from '../../../hooks/useAuth'
import {Route as projectRoute} from '../../../routes/projects/$projectId'
import {ProjectSettingsUnsavedChangesProvider} from './ProjectSettingsUnsavedChanges'

export default function ProjectSettingsPage() {
  const api = useApi()
  const {projectId} = projectRoute.useParams()
  const {data} = useSuspenseQuery(getProjectOptions(api!, projectId))
  const {user, isLoading: isAuthLoading} = useAuth()

  const {main_author} = data
  const basePath = `/projects/${projectId}/settings`
  const accessPath = `${basePath}/collaborators`
  const visibilityPath = `${basePath}/visibility`

  if (isAuthLoading) {
    return null
  }

  if (
    !user?.profile?.sub ||
    !main_author?.user_id ||
    user?.profile?.sub != main_author?.user_id
  ) {
    return <ErrorMessage error={new Error('Page not found')} />
  }

  return (
    <ProjectSettingsUnsavedChangesProvider>
      <PageContent>
        <Box
          sx={{
            display: 'flex',
            gap: 2,
            justifyContent: 'flex-start',
            flexDirection: {xs: 'column', md: 'row'},
          }}
        >
          <Box
            sx={{
              mt: 1.5,
              width: {xs: '100%', md: 240},
              flexShrink: 0,
              minWidth: 0,
            }}
          >
            <PageTree defaultExpandedItems={['settings']}>
              <PageTreeItem
                icon={<InfoIcon />}
                itemId='info'
                href={basePath}
                label='General'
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
            </PageTree>
          </Box>
          <Box sx={{flexGrow: 1, minWidth: 0}}>
            <Outlet />
          </Box>
        </Box>
      </PageContent>
    </ProjectSettingsUnsavedChangesProvider>
  )
}
