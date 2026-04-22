import {
  Box,
  Button,
  Dialog,
  DialogActions,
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

type UploadDialogProps = {
  progress: number | null
  overwriteFileName?: string | null
  onConfirmOverwrite?: () => void
  onCancelOverwrite?: () => void
}

/**
 * Shared upload dialog for file upload progress and overwrite confirmation.
 */
export default function UploadDialog({
  progress,
  overwriteFileName,
  onConfirmOverwrite,
  onCancelOverwrite,
}: UploadDialogProps) {
  const showProgress = progress !== null
  const showOverwrite = Boolean(overwriteFileName)

  if (!showProgress && !showOverwrite) return null

  return (
    <Dialog
      open
      onClose={showOverwrite ? onCancelOverwrite : undefined}
      disableEscapeKeyDown={showProgress}
    >
      {showOverwrite ? (
        <>
          <DialogTitle>Overwrite file</DialogTitle>
          <DialogContent>
            {`A file named "${overwriteFileName}" already exists. Do you want to overwrite it?`}
          </DialogContent>
          <DialogActions>
            <Button onClick={onCancelOverwrite} color='primary'>
              Cancel
            </Button>
            <Button onClick={onConfirmOverwrite} color='primary' autoFocus>
              Overwrite
            </Button>
          </DialogActions>
        </>
      ) : (
        <>
          <DialogTitle>Uploading file ...</DialogTitle>
          <DialogContent>
            <Box width={300}>
              <LinearProgressWithLabel value={progress ?? 0} />
            </Box>
          </DialogContent>
        </>
      )}
    </Dialog>
  )
}
