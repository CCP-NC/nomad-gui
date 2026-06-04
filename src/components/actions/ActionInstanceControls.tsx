import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  Stack,
  Tooltip,
} from '@mui/material'
import {useState} from 'react'

import {useStopAction} from '../../api/mutations'
import {JSONObject} from '../../utils/types'
import {ReplayIcon, StopIcon} from '../misc/icons'
import RunActionDialog from './RunActionDialog'

type ActionInstanceControlsProps = {
  instanceId: string
  actionId: string
  status: string
  inputData?: Record<string, unknown>
}

function ActionInstanceControls({
  instanceId,
  actionId,
  status,
  inputData,
}: ActionInstanceControlsProps) {
  const {mutate, isPending, error} = useStopAction()
  const [isRecreateDialogOpen, setIsRecreateDialogOpen] = useState(false)
  const [isStopDialogOpen, setIsStopDialogOpen] = useState(false)
  const showStopButton = status === 'PENDING' || status === 'RUNNING'

  const handleConfirmStop = () => {
    mutate(instanceId)
    setIsStopDialogOpen(false)
  }

  const handleRecreate = () => {
    setIsRecreateDialogOpen(true)
  }

  return (
    <Stack alignItems='flex-end' spacing={1}>
      <Stack direction='row' spacing={1}>
        <Tooltip title='Recreate'>
          <span>
            <IconButton
              onClick={handleRecreate}
              size='small'
              aria-label='Recreate action'
            >
              <ReplayIcon />
            </IconButton>
          </span>
        </Tooltip>
        {showStopButton && (
          <>
            <Tooltip title='Stop action'>
              <span>
                <IconButton
                  onClick={() => setIsStopDialogOpen(true)}
                  disabled={isPending}
                  size='small'
                  color='error'
                  aria-label='Stop action'
                >
                  <StopIcon />
                </IconButton>
              </span>
            </Tooltip>
          </>
        )}
      </Stack>
      {error && <Alert severity='error'>{error.message}</Alert>}
      <Dialog
        open={isStopDialogOpen}
        onClose={() => setIsStopDialogOpen(false)}
        aria-labelledby='stop-action-dialog-title'
      >
        <DialogTitle id='stop-action-dialog-title'>Stop action?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            This will request the running action to stop.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setIsStopDialogOpen(false)}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirmStop}
            color='error'
            disabled={isPending}
          >
            {isPending ? 'Stopping...' : 'Stop action'}
          </Button>
        </DialogActions>
      </Dialog>
      <RunActionDialog
        open={isRecreateDialogOpen}
        onClose={() => setIsRecreateDialogOpen(false)}
        initialActionId={actionId}
        initialFormData={inputData as JSONObject | undefined}
        initialActionInstanceId={instanceId}
      />
    </Stack>
  )
}

export default ActionInstanceControls
