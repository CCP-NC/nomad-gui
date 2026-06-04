import {
  Box,
  Button,
  CircularProgress,
  IconButton,
  Stack,
  Typography,
} from '@mui/material'

import {
  CameraAltIcon,
  ClearIcon,
  DoneIcon,
  ManageIcon,
  MicIcon,
} from '../../../misc/icons'
import AudioWaveform from './AudioWaveform'
import {formatElapsedTime} from './actionAssetUploadUtils'

type ActionAssetUploadActionsProps = {
  hasAsset: boolean
  isImageUpload: boolean
  isAudioUpload: boolean
  isRecording: boolean
  mediaStream: MediaStream | null
  recordingElapsedSeconds: number
  supportsAudioRecording: boolean
  isControlDisabled: boolean
  isUploading: boolean
  onOpenFilePicker: () => void
  onOpenCameraCapture: () => void
  onStartRecording: () => void
  onConfirmRecording: () => void
  onCancelRecording: () => void
  onClearAsset: () => void
}

export default function ActionAssetUploadActions({
  hasAsset,
  isImageUpload,
  isAudioUpload,
  isRecording,
  mediaStream,
  recordingElapsedSeconds,
  supportsAudioRecording,
  isControlDisabled,
  isUploading,
  onOpenFilePicker,
  onOpenCameraCapture,
  onStartRecording,
  onConfirmRecording,
  onCancelRecording,
  onClearAsset,
}: ActionAssetUploadActionsProps) {
  if (isRecording) {
    return (
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2,
          border: 1,
          borderColor: 'divider',
          borderRadius: 2,
          px: 2,
          py: 1,
          bgcolor: 'background.default',
          minWidth: 0,
        }}
      >
        <Stack
          direction='row'
          spacing={2}
          alignItems='center'
          sx={{flex: '1 1 260px', minWidth: 0}}
        >
          <Stack
            direction='row'
            spacing={1}
            alignItems='center'
            sx={{flexShrink: 0}}
          >
            <Box
              sx={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                bgcolor: 'error.main',
                animation: 'pulse 1.5s ease-in-out infinite',
                '@keyframes pulse': {
                  '0%, 100%': {opacity: 1},
                  '50%': {opacity: 0.4},
                },
              }}
            />
            <Typography
              variant='body2'
              sx={{fontWeight: 600, fontVariantNumeric: 'tabular-nums'}}
            >
              {formatElapsedTime(recordingElapsedSeconds)}
            </Typography>
          </Stack>
          <AudioWaveform stream={mediaStream} />
        </Stack>
        <Stack direction='row' spacing={0.5} sx={{flexShrink: 0}}>
          <IconButton
            size='small'
            onClick={onCancelRecording}
            tabIndex={0}
            aria-label='Cancel recording'
            sx={{
              border: 1,
              borderColor: 'transparent',
              borderRadius: 1.5,
              bgcolor: 'action.hover',
              '&:hover': {
                bgcolor: 'action.selected',
              },
            }}
          >
            <ClearIcon fontSize='small' />
          </IconButton>
          <IconButton
            size='small'
            onClick={onConfirmRecording}
            tabIndex={0}
            aria-label='Confirm recording'
            sx={{
              border: 1,
              borderColor: 'primary.main',
              borderRadius: 1.5,
              bgcolor: 'primary.main',
              color: 'primary.contrastText',
              '&:hover': {
                borderColor: 'primary.dark',
                bgcolor: 'primary.dark',
              },
            }}
          >
            <DoneIcon fontSize='small' />
          </IconButton>
        </Stack>
      </Box>
    )
  }

  return (
    <Stack
      direction={{xs: 'column', sm: 'row'}}
      spacing={1}
      alignItems={{xs: 'stretch', sm: 'center'}}
    >
      <Button
        type='button'
        variant={hasAsset ? 'outlined' : 'contained'}
        onClick={onOpenFilePicker}
        disabled={isControlDisabled}
        startIcon={<ManageIcon />}
        sx={{textTransform: 'none'}}
      >
        {hasAsset ? 'Replace file' : 'Choose file'}
      </Button>
      {hasAsset && (
        <Button
          type='button'
          variant='text'
          color='error'
          onClick={onClearAsset}
          disabled={isControlDisabled}
          startIcon={<ClearIcon />}
          sx={{textTransform: 'none'}}
        >
          Clear
        </Button>
      )}
      {isImageUpload && (
        <Button
          type='button'
          variant='outlined'
          onClick={onOpenCameraCapture}
          disabled={isControlDisabled}
          startIcon={<CameraAltIcon />}
          sx={{textTransform: 'none'}}
        >
          Take photo
        </Button>
      )}
      {isAudioUpload && (
        <Button
          type='button'
          variant='outlined'
          onClick={onStartRecording}
          disabled={isControlDisabled || !supportsAudioRecording}
          startIcon={<MicIcon />}
          sx={{textTransform: 'none'}}
        >
          Record audio
        </Button>
      )}
      {isUploading && <CircularProgress size={20} />}
    </Stack>
  )
}
