import CancelIcon from '@mui/icons-material/Cancel'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import UploadIcon from '@mui/icons-material/Upload'
import WarningIcon from '@mui/icons-material/Warning'
import {Tooltip} from '@mui/material'

import ValueControl from './values/ValueControl'

export type ProcessStatusType = 'SUCCESS' | 'FAILED' | 'PROCESS' | 'READY'

type ProcessStatusProps = {
  /** A status component for the process status of an upload. */
  status: ProcessStatusType
}

/** A status component for the process status of an upload. */
export default function ProcessStatus({status}: ProcessStatusProps) {
  let icon

  switch (status) {
    case 'SUCCESS':
      icon = <CheckCircleIcon sx={{color: 'success.dark', marginRight: 1}} />
      break
    case 'FAILED':
      icon = <CancelIcon sx={{color: 'error.dark', marginRight: 1}} />
      break
    case 'PROCESS':
      icon = <WarningIcon sx={{color: 'warning.dark', marginRight: 1}} />
      break
    default:
      icon = <UploadIcon sx={{color: 'info.dark', marginRight: 1}} />
  }

  return (
    <ValueControl value={status}>
      <Tooltip title={status}>{icon}</Tooltip>
    </ValueControl>
  )
}
