import {Alert, IconButton, Tooltip} from '@mui/material'

import {useStopAction} from '../../hooks/useActions'
import {StopIcon} from '../misc/icons'

type ActionStopButtonProps = {
  instanceId: string
  status: string
}

function ActionStopButton({instanceId, status}: ActionStopButtonProps) {
  const {mutate, isPending, error} = useStopAction()

  const handleStop = () => {
    mutate(instanceId)
  }

  if (status !== 'PENDING' && status !== 'RUNNING') {
    return null
  }

  return (
    <>
      <Tooltip title='Stop Processing'>
        <IconButton onClick={handleStop} disabled={isPending} color='error'>
          <StopIcon />
        </IconButton>
      </Tooltip>
      {error && <Alert severity='error'>{error.message}</Alert>}
    </>
  )
}

export default ActionStopButton
