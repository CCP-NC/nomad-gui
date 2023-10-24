import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import CancelIcon from '@mui/icons-material/Cancel'
import WarningIcon from '@mui/icons-material/Warning'
import UploadIcon from '@mui/icons-material/Upload'
import TextValue from '../values/TextValue'
import ValueControl from '../values/ValueControl'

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
    case 'READY':
      icon = <UploadIcon sx={{color: 'info.dark', marginRight: 1}} />
      break
    default:
      icon = null
  }

  return (
    <ValueControl value={status}>
      {icon}
      <TextValue />
    </ValueControl>
  )
}
