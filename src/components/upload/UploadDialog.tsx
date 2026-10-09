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
      <Typography
        sx={{
          color: 'text.primary',
          minWidth: '2.4rem',
          textAlign: 'right',
        }}
      >{`${Math.round(props.value)}%`}</Typography>
    </Box>
  )
}

type UploadDialogProps = {
  batchProgress?: number | null
  dirProgress?: number | null
  overwriteFileNames?: string[] | null
  onConfirmOverwrite?: () => void
  onCancelOverwrite?: () => void
}

/**
 * Shared upload dialog for file upload progress and overwrite confirmation.
 *
 * batchProgress: The percentage of batches (dirs) already uploaded.
 * dirProgress: The percentage of files of the current batch (dir) already uploaded.
 */
export default function UploadDialog({
  batchProgress = null,
  dirProgress,
  overwriteFileNames,
  onConfirmOverwrite,
  onCancelOverwrite,
}: UploadDialogProps) {
  const showProgress = batchProgress !== null || dirProgress != null
  const showOverwrite = Boolean(overwriteFileNames)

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
            {`At least one of the ${overwriteFileNames?.length ?? 0} files already exists. Do you want to overwrite them?`}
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
          <DialogTitle>Uploading data</DialogTitle>
          <DialogContent>
            {batchProgress !== null && (
              <Box width={300}>
                <Typography>Batches completed</Typography>
                <LinearProgressWithLabel value={batchProgress} />
              </Box>
            )}
            <Box width={300}>
              {batchProgress !== null && (
                <Typography>Current batch progress</Typography>
              )}
              <LinearProgressWithLabel value={dirProgress ?? 0} />
            </Box>
          </DialogContent>
        </>
      )}
    </Dialog>
  )
}
