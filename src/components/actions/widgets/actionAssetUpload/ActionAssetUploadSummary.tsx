import {Box, Chip, IconButton, Typography} from '@mui/material'

import {ActionAssetRef} from '../../../../hooks/useActions'
import {ClearIcon} from '../../../misc/icons'
import {formatBytes} from './actionAssetUploadUtils'

type ActionAssetUploadSummaryProps = {
  assetRef: ActionAssetRef
  disabled?: boolean
  onClear: () => void
}

export default function ActionAssetUploadSummary({
  assetRef,
  disabled,
  onClear,
}: ActionAssetUploadSummaryProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        border: 1,
        borderColor: 'divider',
        borderRadius: 2,
        px: 2,
        py: 1,
        bgcolor: 'background.default',
      }}
    >
      <Chip
        size='small'
        color='primary'
        variant='outlined'
        label='UPLOADED'
        sx={{fontWeight: 700, letterSpacing: '0.03em'}}
      />
      <Typography
        variant='body2'
        sx={{
          flex: 1,
          minWidth: 0,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {assetRef.filename || 'Uploaded file'}
      </Typography>
      <Typography
        variant='body2'
        color='text.secondary'
        sx={{whiteSpace: 'nowrap'}}
      >
        {formatBytes(assetRef.size)}
      </Typography>
      <IconButton
        size='small'
        onClick={onClear}
        disabled={disabled}
        tabIndex={0}
        aria-label='Remove uploaded file'
        sx={{
          border: 1,
          borderColor: 'divider',
          borderRadius: 1.5,
          bgcolor: 'background.paper',
        }}
      >
        <ClearIcon fontSize='small' />
      </IconButton>
    </Box>
  )
}
