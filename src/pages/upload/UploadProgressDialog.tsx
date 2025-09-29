import {
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  LinearProgress,
  LinearProgressProps,
  Typography,
} from '@mui/material'

function LinearProgressWithLabel(props: LinearProgressProps & {value: number}) {
  return (
    <Box display='flex' alignItems='center'>
      <Box width='100%' mr={1}>
        <LinearProgress variant='determinate' {...props} />
      </Box>
      <Typography color='text.primary'>{`${Math.round(
        props.value,
      )}%`}</Typography>
    </Box>
  )
}

type UploadProgressDialogProps = {
  progress: number | null
}

export default function UploadProgressDialog({
  progress,
}: UploadProgressDialogProps) {
  if (!progress && progress !== 0) return null
  return (
    <Dialog open>
      <DialogTitle>Uploading file ...</DialogTitle>
      <DialogContent>
        <Box width={300}>
          <LinearProgressWithLabel value={progress} />
        </Box>
      </DialogContent>
    </Dialog>
  )
}
