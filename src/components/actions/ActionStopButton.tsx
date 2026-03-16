import {Alert, Button, Stack} from '@mui/material'

import {useStopAction} from '../../api/mutations'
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
    <Stack alignItems='flex-end' spacing={1}>
      <Button
        onClick={handleStop}
        disabled={isPending}
        color='error'
        variant='outlined'
        size='small'
        startIcon={<StopIcon />}
        sx={{textTransform: 'none', fontWeight: 600, borderRadius: 2}}
      >
        {isPending ? 'Stopping...' : 'Stop action'}
      </Button>
      {error && <Alert severity='error'>{error.message}</Alert>}
    </Stack>
  )
}

export default ActionStopButton
