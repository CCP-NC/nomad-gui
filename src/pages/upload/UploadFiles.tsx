import GoToIcon from '@mui/icons-material/ChevronRight'
import {Box, Button, Paper} from '@mui/material'

import FilePreview from '../../components/fileviewer/FilePreview'
import {PageTitle} from '../../components/page/Page'
import Link from '../../components/routing/Link'
import useRoute from '../../components/routing/useRoute'
import useRouteData from '../../components/routing/useRouteData'
import {
  DirectoryResponse,
  FileResponse,
  MIs1,
  Size1,
} from '../../models/responseModels'
import {ENV} from '../../utils/env'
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

export default function UploadFiles() {
  const data = useRouteData<unknown, DirectoryResponse | FileResponse>()
  const {path, url} = useRoute()
  const {upload_id} = useRouteData(uploadRoute)
  const {fullMatch, index} = useRoute(filesRoute)
  const encodedFilePath = fullMatch
    .slice(index + 1)
    .map((match) => match.path)
    .map(encodeURIComponent)
    .join('/')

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
      <UploadFilesDownload />
    </Box>
  )

  if (data.m_is === 'File') {
    return (
      <>
        <PageTitle title={path} actions={actions} />
        <Paper sx={{padding: 2}}>
          <FilePreview
            file={`${ENV.API_URL}/uploads/${upload_id}/raw/${encodedFilePath}`}
            size={-1}
          />
        </Paper>
      </>
    )
  }
  return (
    <>
      <UploadActions sx={{my: 1}}>{actions}</UploadActions>
      <UploadFilesTable data={data} />
    </>
  )
}
