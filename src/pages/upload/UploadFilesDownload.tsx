import {Download as DownloadIcon} from '@mui/icons-material'
import {IconButton} from '@mui/material'

import PlaceholderAction from '../../utils/PlaceholderAction'

export default function UploadFilesDownload() {
  return (
    <PlaceholderAction
      component={IconButton}
      description={
        <div>
          This will open a browser download dialog to let you download the file
          (or directory as a zip).
        </div>
      }
    >
      <DownloadIcon />
    </PlaceholderAction>
  )
}
