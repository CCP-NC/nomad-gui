import {EntryResponse, UploadResponse} from '../../models/graphResponseModels'
import Status, {StatusProps} from './Status'
import {FailedIcon, ProcessingIcon, SuccessIcon, UnknownIcon} from './icons'

export type ProcessStatusProps = {
  entity: Pick<UploadResponse | EntryResponse, 'process_status'>
  variant?: 'default' | 'icon'
}

export default function ProcessStatus({
  entity: {process_status} = {},
  variant = 'default',
}: ProcessStatusProps) {
  const statusProps = {variant} as StatusProps
  if (process_status === 'SUCCESS') {
    statusProps.label = 'processed'
    statusProps.icon = <SuccessIcon />
    statusProps.color = 'success'
  } else if (process_status === 'READY' || process_status === 'PROCESS') {
    statusProps.label = 'processing'
    statusProps.icon = <ProcessingIcon />
    statusProps.color = 'warning'
  } else if (process_status === 'FAILED') {
    statusProps.label = 'failed'
    statusProps.icon = <FailedIcon />
    statusProps.color = 'error'
  } else {
    statusProps.label = 'state unknown'
    statusProps.icon = <UnknownIcon />
    statusProps.color = 'error'
  }

  return <Status {...statusProps} />
}
