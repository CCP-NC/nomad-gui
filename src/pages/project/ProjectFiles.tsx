import {Box, Button, Paper, Tooltip} from '@mui/material'
import {useSuspenseQuery} from '@tanstack/react-query'
import {Link} from '@tanstack/react-router'

import FilePreview from '../../components/fileviewer/FilePreview'
import {GoToIcon} from '../../components/misc/icons'
import {PageTitle} from '../../components/page/Page'
import {getRawFileUrl} from '../../components/routing/utils'
import {TableActions} from '../../components/table/TableActions'
import useApi from '../../hooks/useApi'
import usePermissions from '../../hooks/usePermissions'
import {FileResponse, MIs1, Size1} from '../../models/graphResponseModels'
import {getProjectFilesQuery, getProjectQuery} from '../../queries/queries'
import {Route as projectFilesRoute} from '../../routes/projects/$projectId/files/$'
import {SxProps} from '../../utils/types'
import OpenInNorthButton from './OpenInNorthButton'
import ProjectActions from './ProjectActions'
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
  const {data: project} = useSuspenseQuery(getProjectQuery(api!, projectId))
  const {data: files} = useSuspenseQuery(
    getProjectFilesQuery(api!, projectId, path, search),
  )
  const {canWrite} = usePermissions()
  const hasReadme = Object.keys(files).includes('README.md')
  const type = files.m_is
  const primaryActions = (
    <OpenInNorthButton path={path} data={files} projectId={projectId} />
  )

  const secondaryActions = (
    <Box sx={{display: 'flex', flexDirection: 'row', gap: 1}}>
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
      {type === 'File' && (
        <Tooltip title={'Download file'}>
          <ProjectFilesDownload
            path={path}
            type={type}
            data-testid='download-file-or-folder'
          />
        </Tooltip>
      )}
    </Box>
  )

  if (type === 'File') {
    return (
      <>
        <TableActions
          title={path}
          primaryActions={primaryActions}
          secondaryActions={secondaryActions}
        />
        <ProjectFilePreview projectId={projectId} path={path} />
      </>
    )
  }

  return (
    <>
      <ProjectActions
        path={path}
        projectId={projectId}
        files={files}
        project={project}
        title={<PageTitle title='Project files' sx={{mt: 0, mb: 0}} />}
        canWrite={canWrite}
      >
        {secondaryActions}
      </ProjectActions>
      <ProjectFilesTable projectId={projectId} data={files} path={path} />
      {hasReadme && (
        <ProjectFilePreview
          projectId={projectId}
          path=''
          file={`README.md`}
          sx={{mt: 4}}
        />
      )}
    </>
  )
}
