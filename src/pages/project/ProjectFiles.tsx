import {Button, Paper, Tooltip} from '@mui/material'
import {useSuspenseQuery} from '@tanstack/react-query'
import {Link} from '@tanstack/react-router'

import {getProjectFilesQuery} from '../../api/queries'
import useApi from '../../api/useApi'
import FilePreview from '../../components/fileviewer/FilePreview'
import {FileIcon, GoToIcon} from '../../components/misc/icons'
import {PageActions} from '../../components/page/PageActions'
import {PageContent} from '../../components/page/PageContent'
import {getRawFileUrl} from '../../components/routing/utils'
import usePermissions from '../../hooks/usePermissions'
import {FileResponse, MIs1, Size1} from '../../models/graphResponseModels'
import {Route as projectFilesRoute} from '../../routes/projects/$projectId/files/$'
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

export default function ProjectFiles() {
  const api = useApi()
  const {projectId, _splat} = projectFilesRoute.useParams()
  const path = _splat || ''
  const search = projectFilesRoute.useSearch()
  const {data: files} = useSuspenseQuery(
    getProjectFilesQuery(api!, projectId, path, search),
  )
  const {canWrite} = usePermissions()
  const type = files.m_is
  const rawFileUrl = getRawFileUrl(path)
  const {m_is} = files
  const entityType = m_is === 'File' ? 'file' : 'folder'

  const primaryActions = (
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
              targetPath={rawFileUrl}
              projectId={projectId}
              disabled={!canWrite}
            />
          </Tooltip>
          <ProjectFileUploadButton
            projectId={projectId}
            rawFileUrl={rawFileUrl}
            disabled={!canWrite}
          />
          <Button variant='contained' disabled={!canWrite} color='primary'>
            New Entry
          </Button>
        </>
      )}
      {files.entry && (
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

  const secondaryActions = (
    <>
      <Tooltip title={`Download ${entityType}`}>
        <ProjectFilesDownload
          path={path}
          type={m_is!}
          data-testid='download-file-or-folder'
        />
      </Tooltip>
    </>
  )

  return (
    <PageContent>
      <PageActions
        icon={<FileIcon color='primary' />}
        title='Files'
        primaryActions={primaryActions}
        secondaryActions={secondaryActions}
      />
      {type === 'File' ? (
        <ProjectFilePreview projectId={projectId} path={path} />
      ) : (
        <ProjectFilesTable projectId={projectId} data={files} path={path} />
      )}
    </PageContent>
  )
}
