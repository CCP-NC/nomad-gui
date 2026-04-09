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
import {useNavigate} from '@tanstack/react-router'
import {useState} from 'react'

import {useStopAction} from '../../api/mutations'
import {ActionSchema} from '../../hooks/useActions'
import {JSONObject} from '../../utils/types'
import {ReplayIcon, StopIcon} from '../misc/icons'
import ActionDialog from './ActionDialog'

type ActionInstanceControlsProps = {
  instanceId: string
  actionId: string
  status: string
  inputData?: Record<string, unknown>
  recreateActionSchema?: ActionSchema
}

function ActionInstanceControls({
  instanceId,
  actionId,
  status,
  inputData,
  recreateActionSchema,
}: ActionInstanceControlsProps) {
  const navigate = useNavigate()
  const {mutate, isPending, error} = useStopAction()
  const [isRecreateDialogOpen, setIsRecreateDialogOpen] = useState(false)
  const [isStopDialogOpen, setIsStopDialogOpen] = useState(false)
  const showStopButton = status === 'PENDING' || status === 'RUNNING'

  const handleConfirmStop = () => {
    mutate(instanceId)
    setIsStopDialogOpen(false)
  }

  const handleRecreate = () => {
    if (recreateActionSchema) {
      setIsRecreateDialogOpen(true)
      return
    }

    navigate({
      to: '/actions/new',
      search: {actionId},
      state: (prev) => ({
        ...(prev || {}),
        recreateFormData: inputData ?? {},
      }),
    })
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
      {recreateActionSchema && (
        <ActionDialog
          open={isRecreateDialogOpen}
          onClose={() => setIsRecreateDialogOpen(false)}
          action={recreateActionSchema}
          formData={inputData as JSONObject | undefined}
        />
      )}
    </Stack>
  )
}

export default ActionInstanceControls
