import ProcessingIcon from '@mui/icons-material/Autorenew'
import CancelIcon from '@mui/icons-material/Cancel'
import CheckIcon from '@mui/icons-material/Check'
import {Tooltip} from '@mui/material'

import Value from './values/Value/Value'

export type ProcessStatusType = 'SUCCESS' | 'FAILED' | 'PROCESS' | 'READY'

const tooltips = {
  SUCCESS: 'Success',
  FAILED: 'Failed',
  PROCESS: 'Processing',
  READY: 'Processing',
}

type ProcessStatusProps = {
  status: ProcessStatusType
}

export default function ProcessStatus({status}: ProcessStatusProps) {
  let icon

  switch (status) {
    case 'FAILED':
      icon = <CancelIcon color='error' />
      break
    case 'READY':
    case 'PROCESS':
      icon = <ProcessingIcon color='warning' />
      break
    default:
      icon = <CheckIcon color='action' />
  }

  return (
    <Value value={status}>
      <Tooltip title={tooltips[status]}>{icon}</Tooltip>
    </Value>
  )
}
