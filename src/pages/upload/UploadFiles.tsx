import {Typography} from '@mui/material'

import Outlet from '../../components/routing/Outlet'
import useRoute from '../../components/routing/useRoute'
import useRouteData from '../../components/routing/useRouteData'
import {
  DirectoryResponse,
  FileResponse,
  MIs1,
  Size1,
} from '../../models/responseModels'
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
  const {navigate, isLeaf} = useRoute()
  const data = useRouteData<unknown, DirectoryResponse | FileResponse>()

  if (!isLeaf) {
    return <Outlet />
  }

  if (data.m_is === 'File') {
    return <Typography>A file</Typography>
  }

  return <UploadFilesTable data={data} navigate={(path) => navigate({path})} />
}
