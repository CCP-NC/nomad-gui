import {Button} from '@mui/material'

import {DownloadIcon} from '../../components/misc/icons'
import useRoute from '../../components/routing/useRoute'
import useRouteData from '../../components/routing/useRouteData'
import useApi from '../../hooks/useApi'
import {ENV} from '../../utils/env'
import uploadRoute from './uploadRoute'

export default function UploadFilesDownload() {
  const data = useRouteData(uploadRoute)
  const route = useRoute()
  const api = useApi()
  const uploadId = data?.upload_id

  // This already has the "raw/" prefix
  const fileUrl = route.rawFileUrl

  const handleDownload = async () => {
    const downloadUrl = `uploads/${uploadId}/${fileUrl}?compress=true`
    const fileName =
      fileUrl === 'raw/' ? `${uploadId}.zip` : `${fileUrl.split('/').at(-1)}.zip`
    api?.downloadFile(downloadUrl, fileName as string)
  }
  return (
    <Button variant='outlined' onClick={handleDownload}>
      <DownloadIcon />
    </Button>
  )
}
