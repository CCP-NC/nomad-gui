import {Chip, ChipProps, Tooltip} from '@mui/material'

import {EntryResponse, UploadResponse} from '../models/responseModels'
import {Failed, Processing, Success, Unknown} from './icons'

export type ProcessStatusProps = {
  entity: Pick<UploadResponse | EntryResponse, 'process_status'>
  variant?: 'default' | 'icon'
}

export default function ProcessStatus({
  entity: {process_status} = {},
  variant = 'default',
}: ProcessStatusProps) {
  const chipProps = {} as ChipProps
  if (process_status === 'SUCCESS') {
    chipProps.label = 'processed'
    chipProps.icon = <Success />
    chipProps.color = 'success'
  } else if (process_status === 'READY' || process_status === 'PROCESS') {
    chipProps.label = 'processing'
    chipProps.icon = <Processing />
    chipProps.color = 'warning'
  } else if (process_status === 'FAILED') {
    chipProps.label = 'failed'
    chipProps.icon = <Failed />
    chipProps.color = 'error'
  } else {
    chipProps.label = 'state unknown'
    chipProps.icon = <Unknown />
    chipProps.color = 'error'
  }

  if (variant === 'icon') {
    return (
      <Tooltip title={chipProps.label}>
        <Chip
          size='small'
          {...chipProps}
          label={undefined}
          sx={{
            '& .MuiChip-label': {
              padding: 0,
              width: 8,
            },
          }}
        />
      </Tooltip>
    )
  } else {
    return <Chip size='small' {...chipProps} />
  }
}
