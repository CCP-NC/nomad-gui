import {Button, Paper, Tooltip} from '@mui/material'
import {Box} from '@mui/system'
import {useSuspenseQuery} from '@tanstack/react-query'
import {Link} from '@tanstack/react-router'

import {getProjectFilesQuery, getProjectQuery} from '../../api/queries'
import useApi from '../../api/useApi'
import CreateEntryButton from '../../components/archive/CreateEntryButton'
import FilePreview from '../../components/fileviewer/FilePreview'
import {FileIcon, FileTreeIcon, GoToIcon} from '../../components/misc/icons'
import FilesTree from '../../components/page/FilesTree'
import FilesTreeProvider from '../../components/page/FilesTreeProvider'
import {PageActions} from '../../components/page/PageActions'
import {PageContent} from '../../components/page/PageContent'
import {
  PAGE_MARGIN_LEFT,
  PAGE_MARGIN_RIGHT,
} from '../../components/page/constants'
import useFilesTree from '../../components/page/useFilesTree'
import {getRawFileUrl} from '../../components/routing/utils'
import useAuth from '../../hooks/useAuth'
import {useUserGroups} from '../../hooks/useUserGroups'
import {FileResponse, MIs1, Size1} from '../../models/graphResponseModels'
import {Route as projectFilesRoute} from '../../routes/projects/$projectId/files/$'
import {getPermissions} from '../../utils/permissions'
import {SxProps} from '../../utils/types'
import OpenInNorthButton from './OpenInNorthButton'
import ProjectFileUploadButton from './ProjectFileUploadButton'
import ProjectFilesCreateNewFolder from './ProjectFilesCreateNewFolder'
import ProjectFilesDownload from './ProjectFilesDownload'
import ProjectFilesTable from './ProjectFilesTable'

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
  const rawFileUrl = getRawFileUrl(path)
  const relativeFileUrl = file
    ? `/uploads/${projectId}/${rawFileUrl}${rawFileUrl.endsWith('/') ? '' : '/'}${encodeURIComponent(file)}`
    : `/uploads/${projectId}/${rawFileUrl}`

  return (
    <Paper sx={{padding: 2, ...sx}}>
      <FilePreview file={relativeFileUrl} projectId={projectId} size={-1} />
    </Paper>
  )
}

const PrimaryActions = () => {
  const {loadFolderChildren} = useFilesTree()
  const api = useApi()
  const {projectId, _splat} = projectFilesRoute.useParams()
  const path = _splat || ''
  const search = projectFilesRoute.useSearch()
  const {data: files} = useSuspenseQuery(
    getProjectFilesQuery(api!, projectId, path, search, 'full-tree'),
  )
  const {data: project} = useSuspenseQuery(getProjectQuery(api!, projectId))
  const {user} = useAuth()
  const {userGroups} = useUserGroups()
  const {canWrite} = getPermissions(user, userGroups, project)
  const type = files.m_is
  const rawFileUrl = getRawFileUrl(path)
  const entityType = type === 'File' ? 'file' : 'folder'

  return (
    <>
      <OpenInNorthButton
        path={path}
        projectId={projectId}
        data={files}
        disabled={!canWrite}
      />
      {entityType !== 'file' && (
        <>
          <Tooltip title='Create a new folder'>
            <ProjectFilesCreateNewFolder
              onSuccess={() => loadFolderChildren(path, undefined, true)}
              targetPath={rawFileUrl}
              projectId={projectId}
              disabled={!canWrite}
            />
          </Tooltip>
          <ProjectFileUploadButton
            projectId={projectId}
            rawFileUrl={rawFileUrl}
            disabled={!canWrite}
            onSuccess={() => loadFolderChildren(path, undefined, true)}
          />
          <CreateEntryButton
            projectId={projectId}
            disabled={!canWrite}
            path={path}
          />
        </>
      )}
      {files?.entry && (
        <Button
          variant='contained'
          component={Link}
          to={`/projects/${projectId}/entries/${(files as FileResponse).entry?.entry_id}`}
          endIcon={<GoToIcon />}
        >
          Go to Entry
        </Button>
      )}
    </>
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
    getProjectFilesQuery(api!, projectId, path, search, 'full-tree'),
  )
  const type = files?.m_is
  const entityType = type === 'File' ? 'file' : 'folder'

  const secondaryActions = (
    <>
      <Tooltip title={`Download ${entityType}`}>
        <ProjectFilesDownload
          path={path}
          type={type!}
          data-testid='download-file-or-folder'
        />
      </Tooltip>
    </>
  )

  return (
    <PageContent
      disablePadding
      sx={{display: 'flex', minHeight: 0, overflowY: 'auto'}}
    >
      <Box
        display='flex'
        sx={{
          flexGrow: 1,
          minHeight: 0,
        }}
      >
        <FilesTree />
        <Box
          flex={1}
          paddingRight={PAGE_MARGIN_RIGHT}
          sx={{
            minHeight: 0,
            overflowY: 'auto',
          }}
        >
          <Box sx={{display: 'flex'}}>
            <Box sx={{marginLeft: PAGE_MARGIN_LEFT, my: 1}}>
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
                icon={<FileIcon color='primary' />}
                primaryActions={<PrimaryActions />}
                secondaryActions={secondaryActions}
              />
            </Box>
          </Box>

          <Box flex={1} marginLeft={isTreeOpen ? 2 : PAGE_MARGIN_LEFT}>
            {type === 'File' ? (
              <ProjectFilePreview projectId={projectId} path={path} />
            ) : (
              <ProjectFilesTable
                projectId={projectId}
                data={files}
                onDeleted={() => loadFolderChildren(path, undefined, true)}
                path={path}
              />
            )}
          </Box>
        </Box>
      </Box>
    </PageContent>
  )
}
export default function ProjectFiles() {
  return (
    <FilesTreeProvider>
      <ProjectFilesInner />
    </FilesTreeProvider>
  )
}
