import {Box, Button, MenuItem, Tooltip} from '@mui/material'
import {useSuspenseQuery} from '@tanstack/react-query'

import {getProjectFilesOptions, getProjectOptions} from '../../api/queries'
import useApi from '../../api/useApi'
import {useRunActionDialog} from '../../components/actions/useRunActionDialog'
import {useCreateEntryDialog} from '../../components/archive/useCreateEntryDialog'
import {CreateNewFolderIcon, FileIcon} from '../../components/misc/icons'
import OpenInNorthButton from '../../components/north/OpenInNorthButton'
import OpenInNorthMenuItems from '../../components/north/OpenInNorthMenuItems'
import {useOpenInNorthDialog} from '../../components/north/useOpenInNorthDialog'
import {PageActions} from '../../components/page/PageActions'
import {PageContent} from '../../components/page/PageContent'
import {useNewFolderDialog} from '../../components/project/useNewFolderDialog'
import {encodeURIPath} from '../../components/routing/utils'
import {useActionSchemas} from '../../hooks/useActions'
import useAuth from '../../hooks/useAuth'
import {useUserGroups} from '../../hooks/useUserGroups'
import {Route as projectRoute} from '../../routes/projects/$projectId'
import {getPermissions} from '../../utils/permissions'
import ProejctReadmePanel from './ProejctReadmePanel'
import ProjectDetailsPanel from './ProjectDetailsPanel'
import ProjectFileUploadButton from './ProjectFileUploadButton'
import ProjectFilesDownload from './ProjectFilesDownload'
import ProjectFilesTable from './ProjectFilesTable'
import ProjectRecentActions from './ProjectRecentActions'

export default function ProjectOverview() {
  const api = useApi()
  const {projectId} = projectRoute.useParams()
  const search = projectRoute.useSearch()
  const {data: files} = useSuspenseQuery(
    getProjectFilesOptions(api!, projectId, '', search, 'only-current-path'),
  )
  const hasReadme = Object.keys(files).includes('README.md')
  const {data: project} = useSuspenseQuery(getProjectOptions(api!, projectId))
  const {user} = useAuth()
  const {userGroups} = useUserGroups()
  const {canWrite} = getPermissions(user, userGroups, project)
  const {open: openCreateEntry, dialog: createEntryDialog} =
    useCreateEntryDialog({projectId})
  const path = ''
  const targetPath = encodeURIPath(path)
  const {open: openCreateFolder, dialog: createFolderDialog} =
    useNewFolderDialog({
      projectId,
      targetPath,
    })
  const {open: openRunAction, dialog: runActionDialog} = useRunActionDialog({
    uploadId: projectId,
  })
  const {open: openNorthConfirm, dialog: northConfirmDialog} =
    useOpenInNorthDialog({path, projectId})
  const {data: actionSchemas, isLoading: actionSchemasLoading} =
    useActionSchemas()
  const runActionDisabled =
    !canWrite || actionSchemasLoading || !actionSchemas?.length
  const {m_is} = files
  const entityType =
    m_is === 'File' ? 'file' : targetPath === '' ? 'project' : 'folder'

  return (
    <>
      <PageContent>
        <Box
          sx={{
            alignItems: 'flex-start',
            display: 'flex',
            flexDirection: {xs: 'column', lg: 'row'},
            gap: 3,
          }}
        >
          <Box sx={{flex: 1, minWidth: 0, width: '100%'}}>
            <PageActions
              icon={<FileIcon color='primary' />}
              title='All Files'
              xs={{
                right: (
                  <>
                    <Tooltip title={`Download ${entityType}`}>
                      <ProjectFilesDownload
                        path={path}
                        type={m_is!}
                        data-testid='download-file-or-folder'
                      />
                    </Tooltip>
                    <ProjectFileUploadButton
                      projectId={projectId}
                      targetPath={targetPath}
                      disabled={!canWrite}
                    />
                  </>
                ),
                menu: (
                  <>
                    <MenuItem onClick={openCreateEntry} disabled={!canWrite}>
                      New entry
                    </MenuItem>
                    {entityType !== 'file' && (
                      <MenuItem onClick={openCreateFolder} disabled={!canWrite}>
                        New folder
                      </MenuItem>
                    )}
                    <MenuItem
                      onClick={openRunAction}
                      disabled={runActionDisabled}
                    >
                      Run action
                    </MenuItem>
                    <OpenInNorthMenuItems
                      data={files}
                      path={path}
                      projectId={projectId}
                      openConfirmDialog={openNorthConfirm}
                      disabled={!canWrite}
                    />
                  </>
                ),
              }}
              md={{
                right: (
                  <>
                    <Tooltip title={`Download ${entityType}`}>
                      <ProjectFilesDownload
                        path={path}
                        type={m_is!}
                        data-testid='download-file-or-folder'
                      />
                    </Tooltip>
                    <OpenInNorthButton
                      path={path}
                      projectId={projectId}
                      data={files}
                      disabled={!canWrite}
                    />
                    {entityType !== 'file' && (
                      <Tooltip title='Create a new folder'>
                        <Button
                          variant='outlined'
                          onClick={openCreateFolder}
                          disabled={!canWrite}
                        >
                          <CreateNewFolderIcon />
                        </Button>
                      </Tooltip>
                    )}
                    <Button
                      variant='contained'
                      onClick={openRunAction}
                      disabled={runActionDisabled}
                    >
                      Run action
                    </Button>
                    <ProjectFileUploadButton
                      projectId={projectId}
                      targetPath={targetPath}
                      disabled={!canWrite}
                    />
                    <Button
                      variant='contained'
                      onClick={openCreateEntry}
                      disabled={!canWrite}
                    >
                      New entry
                    </Button>
                  </>
                ),
              }}
            />
            <ProjectFilesTable
              path=''
              projectId={projectId}
              data={files}
              // This table navigates to the files page when a file or folder is opened
              navigatePath={(path) => `files/${path}`}
            />
            <ProejctReadmePanel hasReadme={hasReadme} projectId={projectId} />
            <ProjectRecentActions uploadId={projectId} />
            {createEntryDialog}
            {createFolderDialog}
            {runActionDialog}
            {northConfirmDialog}
          </Box>
          <ProjectDetailsPanel project={project} canWrite={canWrite} />
        </Box>
      </PageContent>
    </>
  )
}
