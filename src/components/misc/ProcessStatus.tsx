import {
  EntryResponse,
  UploadResponse as ProjectResponse,
} from '../../models/graphResponseModels'
import SingleStatus, {SingleStatusProps} from './SingleStatus'
import {
  CancelIcon,
  FailedIcon,
  ProcessingIcon,
  SuccessIcon,
  UnknownIcon,
} from './icons'

export type ProcessStatusProps = {
  entity: Pick<ProjectResponse | EntryResponse, 'process_status'>
  variant?: 'default' | 'icon'
}

export default function ProcessStatus({
  entity: {process_status} = {},
  variant = 'default',
}: ProcessStatusProps) {
  const statusProps = {variant} as SingleStatusProps
  if (process_status === 'SUCCESS' || process_status === 'COMPLETED') {
    statusProps.label = 'processed'
    statusProps.icon = <SuccessIcon />
    statusProps.color = 'success'
  } else if (
    process_status === 'READY' ||
    process_status === 'PROCESS' ||
    process_status === 'PENDING' ||
    process_status == 'RUNNING'
  ) {
    statusProps.label = 'processing'
    statusProps.icon = <ProcessingIcon />
    statusProps.color = 'warning'
  } else if (process_status === 'FAILED') {
    statusProps.label = 'failed'
    statusProps.icon = <FailedIcon />
    statusProps.color = 'error'
  } else if (process_status === 'CANCELED' || process_status == 'TERMINATED') {
    statusProps.label = 'canceled'
    statusProps.icon = <CancelIcon />
    statusProps.color = 'error'
  } else {
    statusProps.label = 'state unknown'
    statusProps.icon = <UnknownIcon />
    statusProps.color = 'error'
  }

  return <SingleStatus {...statusProps} />
}
