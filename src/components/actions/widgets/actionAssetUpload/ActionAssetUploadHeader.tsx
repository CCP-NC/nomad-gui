import {Stack, Typography} from '@mui/material'

type ActionAssetUploadHeaderProps = {
  inputId: string
  label: string
  required: boolean
  description?: string
}

export default function ActionAssetUploadHeader({
  inputId,
  label,
  required,
  description,
}: ActionAssetUploadHeaderProps) {
  return (
    <Stack spacing={0.5}>
      <Typography variant='subtitle2' component='label' htmlFor={inputId}>
        {label}
        {required ? ' *' : ''}
      </Typography>
      {description && (
        <Typography variant='caption' color='text.secondary'>
          {description}
        </Typography>
      )}
    </Stack>
  )
}
