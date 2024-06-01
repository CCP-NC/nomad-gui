import {Chip, ChipProps, Tooltip} from '@mui/material'

import {UploadResponse} from '../models/responseModels'
import {Private, Public, Shared} from './icons'

export type VisibilityProps = {
  upload: Pick<
    UploadResponse,
    'published' | 'with_embargo' | 'writers' | 'viewers'
  >
  variant?: 'default' | 'icon'
}

export default function Visibility({
  upload,
  variant = 'default',
}: VisibilityProps) {
  const isPublic = upload.published && !upload.with_embargo
  const isShared =
    upload?.writers?.length || 0 > 0 || upload?.viewers?.length || 0 > 0

  const chipProps = {} as ChipProps
  if (isPublic) {
    chipProps.label = 'published'
    chipProps.icon = <Public />
    chipProps.color = 'primary'
  } else if (isShared) {
    chipProps.label = 'shared'
    chipProps.icon = <Shared />
    chipProps.color = 'warning'
  } else {
    chipProps.label = 'private'
    chipProps.icon = <Private />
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
