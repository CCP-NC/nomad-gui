import {Box, Button, Tooltip} from '@mui/material'

import {ProcessingIcon, StopIcon} from '../../components/misc/icons'
import useRoute from '../../components/routing/useRoute'
import useApi, {useIsApiLoading} from '../../hooks/useApi'
import {useErrors} from '../../legacy/components/errors'
import {UploadResponse as ProjectResponse} from '../../models/graphResponseModels'

const ProjectProcessingActions = ({project}: {project: ProjectResponse}) => {
  const api = useApi()
  const {reload} = useRoute()
  const {raiseError} = useErrors()
  const [isLoading] = useIsApiLoading()

  const handleReprocessButton = () => {
    if (api) {
      api
        .post(`/uploads/${project.upload_id}/action/process`)
        .then(() => {
          reload()
        })
        .catch(raiseError)
    }
  }

  const handleStopProcessButton = () => {
    if (api) {
      api
        .post(`/uploads/${project.upload_id}/action/stop-processing`)
        .then(() => {
          reload()
        })
        .catch(raiseError)
    }
  }

  const disabled = !!project.published || isLoading
  const processing = !!project.process_running

  return (
    <Box sx={{display: 'flex', gap: 1}}>
      {processing ? (
        <Tooltip title='Stop processing'>
          <span>
            <Button
              disabled={disabled}
              onClick={handleStopProcessButton}
              data-testid='project-stop-processing-action'
              variant='outlined'
            >
              <StopIcon />
            </Button>
          </span>
        </Tooltip>
      ) : (
        <Tooltip title='Reprocess'>
          <span>
            <Button
              disabled={disabled}
              onClick={handleReprocessButton}
              data-testid='project-reprocess-action'
              variant='outlined'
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
