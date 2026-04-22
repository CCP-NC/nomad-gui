import {Stack, Tooltip} from '@mui/material'
import {useSuspenseQuery} from '@tanstack/react-query'

import {getProjectFilesQuery, getProjectQuery} from '../../api/queries'
import useApi from '../../api/useApi'
import CreateActionButton from '../../components/actions/CreateActionButton'
import CreateEntryButton from '../../components/archive/CreateEntryButton'
import {FileIcon} from '../../components/misc/icons'
import {PageActions} from '../../components/page/PageActions'
import {PageContent} from '../../components/page/PageContent'
import {getRawFileUrl} from '../../components/routing/utils'
import useAuth from '../../hooks/useAuth'
import {useUserGroups} from '../../hooks/useUserGroups'
import {Route as projectRoute} from '../../routes/projects/$projectId'
import {getPermissions} from '../../utils/permissions'
import OpenInNorthButton from './OpenInNorthButton'
import ProjectFileUploadButton from './ProjectFileUploadButton'
import {ProjectFilePreview} from './ProjectFiles'
import ProjectFilesCreateNewFolder from './ProjectFilesCreateNewFolder'
import ProjectFilesDownload from './ProjectFilesDownload'
import ProjectFilesTable from './ProjectFilesTable'
import ProjectRecentActions from './ProjectRecentActions'

export default function ProjectOverview() {
  const api = useApi()
  const {projectId} = projectRoute.useParams()
  const search = projectRoute.useSearch()
  const {data: files} = useSuspenseQuery(
    getProjectFilesQuery(api!, projectId, '', search, 'only-current-path'),
  )
  const hasReadme = Object.keys(files).includes('README.md')
  const {data: project} = useSuspenseQuery(getProjectQuery(api!, projectId))
  const {user} = useAuth()
  const {userGroups} = useUserGroups()
  const {canWrite} = getPermissions(user, userGroups, project)
  const path = ''
  const rawFileUrl = getRawFileUrl(path)
  const {m_is} = files
  const entityType =
    m_is === 'File' ? 'file' : rawFileUrl === 'raw/' ? 'project' : 'folder'

  return (
    <>
      <PageContent>
        <PageActions
          icon={<FileIcon color='primary' />}
          title='All Files'
          primaryActions={
            <>
              <OpenInNorthButton
                path={path}
                projectId={projectId}
                data={files}
                disabled={!canWrite}
              />
              {entityType !== 'file' && (
                <Tooltip title='Create a new folder'>
                  <ProjectFilesCreateNewFolder
                    targetPath={rawFileUrl}
                    projectId={projectId}
                    disabled={!canWrite}
                  />
                </Tooltip>
              )}
              <ProjectFileUploadButton
                projectId={projectId}
                rawFileUrl={rawFileUrl}
                disabled={!canWrite}
              />
              <CreateActionButton
                disabled={!canWrite}
                buttonLabel='Run action'
                uploadId={projectId}
              />
              <CreateEntryButton projectId={projectId} disabled={!canWrite} />
            </>
          }
          secondaryActions={
            <>
              <Tooltip title={`Download ${entityType}`}>
                <ProjectFilesDownload
                  path={path}
                  type={m_is!}
                  data-testid='download-file-or-folder'
                />
              </Tooltip>
            </>
          }
        />
        <ProjectFilesTable
          path=''
          projectId={projectId}
          data={files}
          // This table navigates to the files page when a file or folder is opened
          navigatePath={(path) => `files/${path}`}
        />
        {hasReadme && (
          <ProjectFilePreview
            projectId={projectId}
            path={''}
            file='README.md'
            sx={{mt: 4}}
          />
        )}
        <Stack direction='row' justifyContent='flex-end' sx={{mt: 1, pr: 0}}>
          <ProjectRecentActions uploadId={projectId} />
        </Stack>
      </PageContent>
    </>
  )
}
