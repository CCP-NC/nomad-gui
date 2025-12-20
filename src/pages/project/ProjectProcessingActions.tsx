import {Box, Button, ButtonProps, Tooltip} from '@mui/material'

import {ProcessingIcon, StopIcon} from '../../components/misc/icons'
import {useReload} from '../../components/routing/useReload'
import useApi from '../../hooks/useApi'
import {useErrors} from '../../legacy/components/errors'

const ProjectProcessingActions = ({
  projectId,
  processRunning,
  isLoading,
  ...buttonProps
}: {
  projectId: string
  processRunning: boolean
  isLoading?: boolean
} & ButtonProps) => {
  const api = useApi()
  const {raiseError} = useErrors()
  const reload = useReload()

  const handleReprocessButton = () => {
    if (api) {
      api
        .post(`/uploads/${projectId}/action/process`)
        .then(() => {
          reload()
        })
        .catch(raiseError)
    }
  }

  const handleStopProcessButton = () => {
    if (api) {
      api
        .post(`/uploads/${projectId}/action/stop-processing`)
        .then(() => {
          reload()
        })
        .catch(raiseError)
    }
  }

  const disabled = isLoading || buttonProps.disabled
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
              disabled={disabled}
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
              disabled={disabled}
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
