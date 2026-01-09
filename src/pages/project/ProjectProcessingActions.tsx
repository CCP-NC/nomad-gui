import {Box, Button, ButtonProps, Tooltip} from '@mui/material'

import {useProjectProcess, useProjectStopProcessing} from '../../api/mutations'
import {ProcessingIcon, StopIcon} from '../../components/misc/icons'
import {useErrors} from '../../legacy/components/errors'

const ProjectProcessingActions = ({
  projectId,
  processRunning,
  ...buttonProps
}: {
  projectId: string
  processRunning: boolean
} & ButtonProps) => {
  const {raiseError} = useErrors()
  const processMutation = useProjectProcess(projectId)
  const stopProcessingMutation = useProjectStopProcessing(projectId)

  const handleReprocessButton = () => {
    processMutation.mutate(undefined, {onError: raiseError})
  }

  const handleStopProcessButton = () => {
    stopProcessingMutation.mutate(undefined, {onError: raiseError})
  }

  const stopDisabled = stopProcessingMutation.isPending || buttonProps.disabled
  const reprocessDisabled = stopDisabled || processMutation.isPending
  const processing = !!processRunning

  return (
    <Box sx={{display: 'flex', gap: 1}}>
      {processing ? (
        <Tooltip title='Stop processing'>
          <span>
            <Button
              onClick={handleStopProcessButton}
              data-testid='project-stop-processing-action'
              variant='outlined'
              {...buttonProps}
              disabled={stopDisabled}
            >
              <StopIcon />
            </Button>
          </span>
        </Tooltip>
      ) : (
        <Tooltip title='Reprocess'>
          <span>
            <Button
              onClick={handleReprocessButton}
              data-testid='project-reprocess-action'
              variant='outlined'
              {...buttonProps}
              disabled={reprocessDisabled}
            >
              <ProcessingIcon />
            </Button>
          </span>
        </Tooltip>
      )}
    </Box>
  )
}

export default ProjectProcessingActions
