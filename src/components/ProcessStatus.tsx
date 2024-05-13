import ProcessingIcon from '@mui/icons-material/Autorenew'
import CancelIcon from '@mui/icons-material/Cancel'
import CheckIcon from '@mui/icons-material/Check'
import QuestionMarkIcon from '@mui/icons-material/QuestionMark'
import {Tooltip} from '@mui/material'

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
    case 'SUCCESS':
      icon = <CheckIcon color='success' />
      break
    default:
      icon = <QuestionMarkIcon color='warning' />
  }
  return <Tooltip title={tooltips[status]}>{icon}</Tooltip>
}
