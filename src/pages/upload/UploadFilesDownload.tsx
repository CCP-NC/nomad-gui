import {Button} from '@mui/material'
import {forwardRef} from 'react'

import {DownloadIcon} from '../../components/misc/icons'
import useRoute from '../../components/routing/useRoute'
import useRouteData from '../../components/routing/useRouteData'
import {useIsApiLoading} from '../../hooks/useApi'
import {DirectoryResponse, FileResponse} from '../../models/graphResponseModels'
import {ENV} from '../../utils/env'
import uploadRoute from './uploadRoute'

const UploadFilesDownload = forwardRef<HTMLButtonElement>(
  function UploadFilesDownload(props, ref) {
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
      <Button
        variant='outlined'
        onClick={handleDownload}
        disabled={isLoading}
        {...props}
        ref={ref}
      >
        <DownloadIcon />
      </Button>
    )
  },
)
export default UploadFilesDownload
