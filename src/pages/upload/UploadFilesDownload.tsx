import {Button} from '@mui/material'

import {DownloadIcon} from '../../components/misc/icons'
import useRouteData from '../../components/routing/useRouteData'
import {ENV} from '../../utils/env'
import uploadRoute from './uploadRoute'

export default function UploadFilesDownload() {
  const data = useRouteData(uploadRoute)
  const uploadId = data?.upload_id
  const baseApiURL = ENV.API_URL
  const handleDownload = () => {
    const downloadUrl = `${baseApiURL}/uploads/${uploadId}/raw/?compress=true`
    window.location.assign(downloadUrl)
  }
  return (
    <Button variant='outlined' onClick={handleDownload}>
      <DownloadIcon />
    </Button>
  )
}
