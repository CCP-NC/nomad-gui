import {Box, Button, Paper} from '@mui/material'

import FilePreview from '../../components/fileviewer/FilePreview'
import {GoToIcon} from '../../components/misc/icons'
import useSelect from '../../components/navigation/useSelect'
import Link from '../../components/routing/Link'
import useRoute from '../../components/routing/useRoute'
import useRouteData from '../../components/routing/useRouteData'
import {TableActions} from '../../components/table/TableActions'
import {
  DirectoryResponse,
  FileResponse,
  MIs1,
  Size1,
} from '../../models/graphResponseModels'
import {ENV} from '../../utils/env'
import {SxProps} from '../../utils/types'
import UploadActions from './UploadActions'
import UploadFilesDownload from './UploadFilesDownload'
import UploadFilesTable from './UploadFilesTable'
import uploadRoute, {filesRoute} from './uploadRoute'

export interface FileResponseWithName extends FileResponse {
  name: string
}

export interface DirectoryResponseWithName {
  name: string
  size: Size1
  m_is?: MIs1
}

export type UploadFilePreviewProps = {
  file?: string
} & SxProps

export function UploadFilePreview({file, sx = {}}: UploadFilePreviewProps) {
  const {fullMatch, route} = useRoute(filesRoute)
  const {upload_id} = useRouteData(uploadRoute)

  // filesIndex should always be 3, are there situations where it's not?
  // FIXME raw file path should be retrieved from the route instead
  const filesBaseIndex = fullMatch.findIndex(
    (match) => match.route.routeId === route.routeId,
  )
  const matchPathParts = fullMatch
    .slice(filesBaseIndex + 1)
    .map((match) => match.path)
  const pathParts = file
    ? [...matchPathParts.slice(0, -1), file]
    : matchPathParts
  const encodedFilePath = pathParts.map(encodeURIComponent).join('/')
  const fullFileUrl = `${ENV.API_URL}/uploads/${upload_id}/raw/${encodedFilePath}`

  return (
    <Paper sx={{padding: 2, ...sx}}>
      <FilePreview file={fullFileUrl} upload_id={upload_id} size={-1} />
    </Paper>
  )
}

export default function UploadFiles() {
  const data = useRouteData<unknown, DirectoryResponse | FileResponse>()
  const {path, url} = useRoute()
  const {upload_id} = useRouteData(uploadRoute)
  const {isPage} = useSelect()

  const actions = (
    <Box sx={{display: 'flex', flexDirection: 'row', gap: 1}}>
      {data.entry && (
        <Button
          variant='contained'
          component={Link}
          to={url({
            path: `/uploads/${upload_id}/entries/${
              (data as FileResponse).entry?.entry_id
            }`,
          })}
          endIcon={<GoToIcon />}
        >
          Go to Entry
        </Button>
      )}
      {data.m_is === 'File' && <UploadFilesDownload />}
    </Box>
  )

  if (data.m_is === 'File') {
    return (
      <>
        <TableActions title={path} primaryActions={isPage && actions} />
        <UploadFilePreview file={path} />
      </>
    )
  }
  return (
    <>
      <UploadActions>{actions}</UploadActions>
      <UploadFilesTable data={data} />
    </>
  )
}
