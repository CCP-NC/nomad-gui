import {Button, MenuItem, Paper, Tooltip} from '@mui/material'
import {Box} from '@mui/system'
import {useSuspenseQuery} from '@tanstack/react-query'
import {Link} from '@tanstack/react-router'

import {getProjectFilesOptions, getProjectOptions} from '../../api/queries'
import useApi from '../../api/useApi'
import {useCreateEntryDialog} from '../../components/archive/useCreateEntryDialog'
import FilePreview from '../../components/fileviewer/FilePreview'
import {
  CreateNewFolderIcon,
  FileIcon,
  FileTreeIcon,
  GoToIcon,
} from '../../components/misc/icons'
import OpenInNorthButton from '../../components/north/OpenInNorthButton'
import OpenInNorthMenuItems from '../../components/north/OpenInNorthMenuItems'
import {useOpenInNorthDialog} from '../../components/north/useOpenInNorthDialog'
import FilesTree from '../../components/page/FilesTree'
import FilesTreeProvider from '../../components/page/FilesTreeProvider'
import {PageActions} from '../../components/page/PageActions'
import {PageContent} from '../../components/page/PageContent'
import {
  PAGE_MARGIN_LEFT,
  PAGE_MARGIN_RIGHT,
} from '../../components/page/constants'
import useFilesTree from '../../components/page/useFilesTree'
import {
  entryLinkProcessingMessage,
  isEntryLinkDisabled,
} from '../../components/project/entryLinkProcessing'
import {useNewFolderDialog} from '../../components/project/useNewFolderDialog'
import {encodeURIPath} from '../../components/routing/utils'
import {usePermissions} from '../../hooks/usePermissions'
import {FileResponse, MIs1, Size1} from '../../models/graphResponseModels'
import {Route as projectFilesRoute} from '../../routes/projects/$projectId/files/$'
import {SxProps} from '../../utils/types'
import ProjectFileUploadButton from './ProjectFileUploadButton'
import ProjectFilesDownload from './ProjectFilesDownload'
import ProjectFilesTable from './ProjectFilesTable'
import {useProjectFilesDownload} from './useProjectFilesDownload'

export interface FileResponseWithName extends FileResponse {
  name: string
}

export interface DirectoryResponseWithName {
  name: string
  size: Size1
  m_is?: MIs1
}

export type ProjectFilePreviewProps = {
  projectId: string
  path: string
  file?: string
} & SxProps

export function ProjectFilePreview({
  projectId,
  path,
  file,
  sx = {},
}: ProjectFilePreviewProps) {
  const encodedPath = encodeURIPath(path)
  const relativeFileUrl = file
    ? `/uploads/${projectId}/raw/${encodedPath}${encodedPath.endsWith('/') ? '' : '/'}${encodeURIComponent(file)}`
    : `/uploads/${projectId}/raw/${encodedPath}`

  return (
    <Paper sx={{padding: 2, ...sx}}>
      <FilePreview file={relativeFileUrl} projectId={projectId} size={-1} />
    </Paper>
  )
}

type GoToEntryButtonProps = {
  projectId: string
  entryId?: string
  disabled?: boolean
}

function GoToEntryButton({projectId, entryId, disabled}: GoToEntryButtonProps) {
  if (disabled) {
    return (
      <Tooltip title={entryLinkProcessingMessage}>
        <span>
          <Button variant='contained' endIcon={<GoToIcon />} disabled>
            Go to Entry
          </Button>
        </span>
      </Tooltip>
    )
  }

  return (
    <Button
      variant='contained'
      component={Link}
      to={`/projects/${projectId}/entries/${entryId}`}
      endIcon={<GoToIcon />}
    >
      Go to Entry
    </Button>
  )
}

function ProjectFilesInner() {
  const api = useApi()

  const {projectId, _splat} = projectFilesRoute.useParams()
  const {loadFolderChildren, setIsTreeOpen, isTreeOpen, isDrawerMode} =
    useFilesTree()
  const path = _splat || ''
  const search = projectFilesRoute.useSearch()
  const {data: files} = useSuspenseQuery(
    getProjectFilesOptions(api!, projectId, path, search, 'full-tree'),
  )
  const {data: project} = useSuspenseQuery(getProjectOptions(api!, projectId))
  const type = files?.m_is
  const entityType = type === 'File' ? 'file' : 'folder'
  const {canWrite} = usePermissions(project)
  // The upload and create-folder APIs take the path relative to the upload
  // root. `getRawFileUrl` builds download urls and prepends `raw/`, which would
  // upload into a stray `raw` directory instead of the current folder.
  const targetPath = encodeURIPath(path)
  const {open: openCreateEntry, dialog: createEntryDialog} =
    useCreateEntryDialog({projectId, path})
  const {open: openCreateFolder, dialog: createFolderDialog} =
    useNewFolderDialog({
      projectId,
      targetPath,
      onSuccess: () => loadFolderChildren(path, undefined, true),
    })
  const {open: openNorthConfirm, dialog: northConfirmDialog} =
    useOpenInNorthDialog({path, projectId})
  const download = useProjectFilesDownload({path, type: type!})

  return (
    <PageContent sx={{display: 'flex', minHeight: 0}}>
      <Box
        display='flex'
        sx={{
          flexGrow: 1,
          minWidth: 0,
          minHeight: 0,
        }}
      >
        <FilesTree />
        <Box
          flex={1}
          sx={{
            minWidth: 0,
            minHeight: 0,
            overflowY: 'auto',
          }}
        >
          <Box sx={{display: 'flex'}}>
            <Box sx={{my: 1}}>
              {(isDrawerMode || !isTreeOpen) && (
                <Tooltip
                  title={isTreeOpen ? 'Collapse file tree' : 'Expand file tree'}
                >
                  <Button
                    onClick={() => {
                      setIsTreeOpen((prev) => !prev)
                    }}
                    variant='outlined'
                  >
                    <FileTreeIcon />
                  </Button>
                </Tooltip>
              )}
            </Box>
            <Box flex={1}>
              <PageActions
                icon={<FileIcon />}
                sm={{
                  right: (
                    <>
                      <Tooltip title={`Download ${entityType}`}>
                        <ProjectFilesDownload
                          path={path}
                          type={type!}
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
                        <>
                          <Tooltip title='Create a new folder'>
                            <Button
                              variant='outlined'
                              onClick={openCreateFolder}
                              disabled={!canWrite}
                              data-testid='create-new-folder-button'
                            >
                              <CreateNewFolderIcon />
                            </Button>
                          </Tooltip>
                          <ProjectFileUploadButton
                            projectId={projectId}
                            targetPath={targetPath}
                            disabled={!canWrite}
                            onSuccess={() =>
                              loadFolderChildren(path, undefined, true)
                            }
                          />
                          <Button
                            variant='contained'
                            onClick={openCreateEntry}
                            disabled={!canWrite}
                          >
                            New entry
                          </Button>
                        </>
                      )}
                      {files?.entry && (
                        <GoToEntryButton
                          projectId={projectId}
                          entryId={(files as FileResponse).entry?.entry_id}
                          disabled={isEntryLinkDisabled(project)}
                        />
                      )}
                    </>
                  ),
                }}
                xs={{
                  right: (
                    <>
                      {entityType !== 'file' && (
                        <ProjectFileUploadButton
                          projectId={projectId}
                          targetPath={targetPath}
                          disabled={!canWrite}
                          onSuccess={() =>
                            loadFolderChildren(path, undefined, true)
                          }
                        />
                      )}
                      {files?.entry && (
                        <GoToEntryButton
                          projectId={projectId}
                          entryId={(files as FileResponse).entry?.entry_id}
                          disabled={isEntryLinkDisabled(project)}
                        />
                      )}
                    </>
                  ),
                  menu: (
                    <>
                      {entityType !== 'file' && (
                        <MenuItem
                          onClick={openCreateEntry}
                          disabled={!canWrite}
                        >
                          New entry
                        </MenuItem>
                      )}
                      {entityType !== 'file' && (
                        <MenuItem
                          onClick={openCreateFolder}
                          disabled={!canWrite}
                        >
                          New folder
                        </MenuItem>
                      )}
                      <MenuItem onClick={download}>
                        Download {entityType}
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
              />
            </Box>
          </Box>

          <Box flex={1}>
            {type === 'File' ? (
              <ProjectFilePreview projectId={projectId} path={path} />
            ) : (
              <ProjectFilesTable
                projectId={projectId}
                project={project}
                data={files}
                onDeleted={() => loadFolderChildren(path, undefined, true)}
                path={path}
              />
            )}
          </Box>
        </Box>
      </Box>
      {createEntryDialog}
      {createFolderDialog}
      {northConfirmDialog}
    </PageContent>
  )
}
export default function ProjectFiles() {
  const {projectId, _splat} = projectFilesRoute.useParams()
  const search = projectFilesRoute.useSearch()
  return (
    <FilesTreeProvider
      projectId={projectId}
      path={_splat || ''}
      mode='navigation'
      search={search}
    >
      <ProjectFilesInner />
    </FilesTreeProvider>
  )
}
