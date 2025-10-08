import {Button} from '@mui/material'

import {DownloadIcon} from '../../components/misc/icons'
import useRouteData from '../../components/routing/useRouteData'
import {ENV} from '../../utils/env'
import uploadRoute from './uploadRoute'
import useRoute from '../../components/routing/useRoute'

export default function UploadFilesDownload() {
  const data = useRouteData(uploadRoute)
  const route = useRoute()
  const uploadId = data?.upload_id
  const baseApiURL = ENV.API_URL

  // This already has the "raw/" prefix
  const fileUrl = route.rawFileUrl 

  const handleDownload = () => {
    const downloadUrl = `${baseApiURL}/uploads/${uploadId}/${fileUrl}?compress=true`
    window.location.assign(downloadUrl)
  }
  return (
    <Button variant='outlined' onClick={handleDownload}>
      <DownloadIcon />
    </Button>
  )
}
