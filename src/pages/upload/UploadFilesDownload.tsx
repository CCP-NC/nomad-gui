import {Button, Tooltip} from '@mui/material'

import {DownloadIcon} from '../../components/misc/icons'
import useRoute from '../../components/routing/useRoute'
import useRouteData from '../../components/routing/useRouteData'
import {useIsApiLoading} from '../../hooks/useApi'
import {DirectoryResponse, FileResponse} from '../../models/graphResponseModels'
import {ENV} from '../../utils/env'
import uploadRoute from './uploadRoute'

export default function UploadFilesDownload() {
  const entityData = useRouteData<unknown, DirectoryResponse | FileResponse>()
  const uploadData = useRouteData(uploadRoute)
  const [isLoading] = useIsApiLoading()
  const route = useRoute()

  const uploadId = uploadData?.upload_id

  // This already has the "raw/" prefix
  const entityUrl = route.rawFileUrl

  const handleDownload = async () => {
    const isFile = entityData.m_is === 'File'
    const downloadUrl = `uploads/${uploadId}/${entityUrl}?compress=${!isFile}`
    window.location.assign(`${ENV.API_URL}/${downloadUrl}`)
  }
  return (
    <Tooltip title={`Download ${entityData.m_is?.toLowerCase()}`} arrow>
      <Button variant='outlined' onClick={handleDownload} disabled={isLoading}>
        <DownloadIcon />
      </Button>
    </Tooltip>
  )
}
