import {Typography} from '@mui/material'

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

  if (data.m_is === 'File') {
    return <Typography>A file</Typography>
  }
  return (
    <>
      <UploadActions sx={{my: 2}} />
      <UploadFilesTable data={data} navigate={(path) => navigate({path})} />
    </>
  )
}
