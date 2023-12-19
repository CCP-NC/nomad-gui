import {Download as DownloadIcon} from '@mui/icons-material'
import {IconButton, Paper} from '@mui/material'

import FilePreview from '../../components/fileviewer/FilePreview'
import {PageTitle} from '../../components/page/Page'
import useRoute from '../../components/routing/useRoute'
import useRouteData from '../../components/routing/useRouteData'
import {
  DirectoryResponse,
  FileResponse,
  MIs1,
  Size1,
} from '../../models/responseModels'
import UploadActions from './UploadActions'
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
  const {navigate} = useRoute()
  const data = useRouteData<unknown, DirectoryResponse | FileResponse>()
  const {path} = useRoute()
  const {upload_id} = useRouteData(uploadRoute)
  const {fullMatch, index} = useRoute(filesRoute)
  const filePath = fullMatch
    .slice(index + 1)
    .map((match) => match.path)
    .join('/')

  const actions = (
    <IconButton>
      <DownloadIcon />
    </IconButton>
  )

  if (data.m_is === 'File') {
    return (
      <>
        <PageTitle title={path} actions={actions} />
        <Paper sx={{padding: 2}}>
          <FilePreview
            file={`${
              import.meta.env.VITE_API_URL
            }/uploads/${upload_id}/raw/${filePath}`}
            size={-1}
          />
        </Paper>
      </>
    )
  }
  return (
    <>
      <UploadActions sx={{my: 2}}>{actions}</UploadActions>
      <UploadFilesTable data={data} navigate={(path) => navigate({path})} />
    </>
  )
}
