import {Box, Button, ButtonProps, Tooltip, keyframes} from '@mui/material'

import {useProjectProcess, useProjectStopProcessing} from '../../api/mutations'
import {ProcessingIcon} from '../../components/misc/icons'
import {useErrors} from '../../legacy/components/errors'

const spin = keyframes`
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
`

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
      <Tooltip title={processing ? 'Stop processing' : 'Reprocess'}>
        <span>
          <Button
            onClick={
              processing ? handleStopProcessButton : handleReprocessButton
            }
            data-testid={
              processing
                ? 'project-stop-processing-action'
                : 'project-reprocess-action'
            }
            variant='outlined'
            {...buttonProps}
            disabled={processing ? stopDisabled : reprocessDisabled}
          >
            <ProcessingIcon
              sx={
                processing
                  ? {animation: `${spin} 1s linear infinite`}
                  : undefined
              }
            />
          </Button>
        </span>
      </Tooltip>
    </Box>
  )
}

export default ProjectProcessingActions
