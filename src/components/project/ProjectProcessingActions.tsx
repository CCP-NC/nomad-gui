import {
  Box,
  Button,
  ButtonProps,
  CircularProgress,
  Popover,
  Step,
  StepContent,
  Stepper,
  Tooltip,
  Typography,
} from '@mui/material'
import {StepIconProps} from '@mui/material/StepIcon'
import StepLabel from '@mui/material/StepLabel'
import {Theme, alpha} from '@mui/material/styles'
import React, {useState} from 'react'

import {useProjectProcess, useProjectStopProcessing} from '../../api/mutations'
import {
  ArrowDropDownIcon,
  SuccessIcon,
  WarningIcon,
} from '../../components/misc/icons'
import {useErrors} from '../../legacy/components/errors'

interface ProcessInfoProps {
  process_status?: string
  last_status_message?: string
  errors?: string[]
  warnings?: string[]
  complete_time?: string
  n_entries?: number
  processing_successful?: number
  processing_failed?: number
}

interface ProjectProcessingActionsProps {
  open: boolean
  onClose: () => void
  info: ProcessInfoProps
  state: string
  anchorEl: HTMLElement | null
  onReprocess: () => void
  onStop: () => void
  disabled?: boolean
}

interface ProjectProcessingControlProps extends ButtonProps {
  processRunning: boolean
  processInfo: ProcessInfoProps
  onReprocess: () => void
  onStop: () => void
}

function toTitleCase(value: string) {
  return value.replace(/\w\S*/g, (word) => {
    return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
  })
}

function getStateAttributes(state: string, info: ProcessInfoProps) {
  return (
    {
      running: {
        label: 'Processing',
        summary: '',
        color: 'primary.main',
      },
      success: {
        label: 'Completed',
        summary: `Processing completed${info.complete_time ? ` at ${new Date(info.complete_time).toLocaleString()}` : ''}.`,
        color: 'success.main',
      },
      failure: {
        label: 'Failed',
        summary: 'Processing failed.',
        color: 'error.main',
      },
      pending: {
        label: 'Idle',
        summary: 'Processing is idle.',
        color: 'primary.main',
      },
      ready: {
        label: 'Idle',
        summary: 'Processing is idle.',
        color: 'primary.main',
      },
    }[state] ?? {
      label: 'Unknown',
      summary: '',
      color: 'primary.main',
    }
  )
}

function ProcessingIcon({active, className, ...stepIconProps}: StepIconProps) {
  const isCompleted = stepIconProps.completed ?? !active
  const testId = active
    ? 'project-processing-indicator'
    : 'project-success-indicator'

  if (active) {
    return (
      <CircularProgress size={20} className={className} data-testid={testId} />
    )
  }

  if (stepIconProps.error) {
    return (
      <WarningIcon
        color='error'
        sx={{fontSize: 20}}
        className={className}
        data-testid={testId}
      />
    )
  }

  if (isCompleted) {
    return (
      <SuccessIcon
        color='success'
        sx={{fontSize: 20}}
        className={className}
        data-testid={testId}
      />
    )
  }

  return (
    <Box
      className={className}
      data-testid={testId}
      sx={{
        width: 20,
        height: 20,
        borderRadius: '50%',
        border: 2,
        borderColor: 'action.disabled',
        boxSizing: 'border-box',
      }}
    />
  )
}

function ProcessingDetailsDialog({
  open,
  onClose,
  info,
  state,
  anchorEl,
  onReprocess,
  onStop,
  disabled,
}: ProjectProcessingActionsProps) {
  const stateAttributes = getStateAttributes(state, info)
  const labels = ['matching', 'parsing', 'cleanup']
  const activeProcess =
    state === 'success' || state === 'failure'
      ? labels.length
      : state !== 'running'
        ? -1
        : labels.findIndex((label) =>
            (info?.last_status_message || 'cleanup')
              .toLowerCase()
              .includes(label),
          )

  const successfulEntries = info.processing_successful ?? 0
  const failedEntries = info.processing_failed ?? 0
  const parsingDone = state !== 'running' || activeProcess > 1

  const contents: Record<string, string> = {
    matching: `Matched files to ${info.n_entries ?? 0} entries.`,
    parsing: parsingDone
      ? `${successfulEntries} entries successfully processed, ${failedEntries} entries failed processing.`
      : `${successfulEntries} of ${info.n_entries ?? 0} matched entries processed.`,
    cleanup: `${info.warnings?.length ?? 0} warnings, ${info.errors?.length ?? 0} errors found during processing.`,
  }

  return (
    <Popover
      open={open}
      onClose={onClose}
      anchorEl={anchorEl}
      anchorOrigin={{
        vertical: 'bottom',
        horizontal: 'right',
      }}
      transformOrigin={{
        vertical: 'top',
        horizontal: 'right',
      }}
    >
      <Box sx={{p: 2, minWidth: 260}}>
        <Typography sx={{mb: 1, fontSize: '1.125rem', fontWeight: 700}}>
          Processing status
        </Typography>
        {state !== 'running' && (
          <Box
            sx={{
              mb: 1.5,
              px: 1,
              py: 0.75,
              borderRadius: 1,
              border: 1,
              borderColor: stateAttributes.color,
              backgroundColor: (theme: Theme) => {
                if (state === 'success')
                  return alpha(theme.palette.success.main, 0.08)
                if (state === 'failure')
                  return alpha(theme.palette.error.main, 0.08)
                return alpha(theme.palette.action.active, 0.06)
              },
              display: 'flex',
              alignItems: 'center',
              gap: 0.75,
            }}
          >
            <ProcessingIcon
              active={false}
              completed={state === 'success' || state === 'failure'}
              error={state === 'failure'}
              icon=''
            />
            <Typography sx={{fontSize: '0.875rem'}}>
              {stateAttributes.summary}
            </Typography>
          </Box>
        )}
        <Stepper activeStep={activeProcess} orientation='vertical'>
          {labels.map((label, index) => (
            <Step
              key={label}
              expanded={activeProcess >= 0 && index <= activeProcess}
            >
              <StepLabel slots={{stepIcon: ProcessingIcon}}>
                <Typography sx={{fontSize: '0.875rem', fontWeight: 700}}>
                  {toTitleCase(label)}
                </Typography>
              </StepLabel>
              {contents[label] && (
                <StepContent slotProps={{transition: {unmountOnExit: false}}}>
                  <Typography sx={{fontSize: '0.8125rem'}}>
                    {contents[label]}
                  </Typography>
                </StepContent>
              )}
            </Step>
          ))}
        </Stepper>
        <Box sx={{display: 'flex', flexDirection: 'column', mt: 1}}>
          <Button
            onClick={state === 'running' ? onStop : onReprocess}
            disabled={disabled}
            variant='outlined'
            sx={{width: '100%', mb: 1}}
            data-testid={
              state === 'running'
                ? 'project-stop-processing-action'
                : 'project-reprocess-action'
            }
          >
            {state === 'running' ? 'Stop processing' : 'Reprocess'}
          </Button>
          <Button onClick={onClose} sx={{alignSelf: 'flex-end'}}>
            Close
          </Button>
        </Box>
      </Box>
    </Popover>
  )
}

function ProjectProcessingControl({
  processRunning,
  processInfo,
  onReprocess,
  onStop,
  ...buttonProps
}: ProjectProcessingControlProps) {
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [detailsAnchorEl, setDetailsAnchorEl] = useState<HTMLElement | null>(
    null,
  )

  const processState = (
    processRunning ? 'RUNNING' : processInfo?.process_status || 'PENDING'
  ).toLowerCase()

  const handleShowProcessDetailsButton = (
    event: React.MouseEvent<HTMLButtonElement>,
  ) => {
    setDetailsAnchorEl(event.currentTarget)
    setDetailsOpen(true)
  }

  const handleCloseProcessDetails = () => {
    setDetailsOpen(false)
    setDetailsAnchorEl(null)
  }

  const processStateAttributes = getStateAttributes(processState, processInfo)

  return (
    <Box sx={{display: 'flex', alignItems: 'center'}}>
      <Tooltip title='Show processing details'>
        <span>
          <Button
            variant='outlined'
            onClick={handleShowProcessDetailsButton}
            data-testid='project-show-processing-details-action'
            startIcon={
              <ProcessingIcon
                active={processState === 'running'}
                completed={
                  processState === 'success' || processState === 'failure'
                }
                error={processState === 'failure'}
                icon=''
              />
            }
            sx={{
              color: processStateAttributes.color,
              borderColor: processStateAttributes.color,
              '&:hover': {
                borderColor: processStateAttributes.color,
              },
            }}
            {...buttonProps}
          >
            {processStateAttributes.label}
            <ArrowDropDownIcon />
          </Button>
        </span>
      </Tooltip>
      <ProcessingDetailsDialog
        open={detailsOpen}
        onClose={handleCloseProcessDetails}
        info={processInfo}
        state={processState}
        anchorEl={detailsAnchorEl}
        onReprocess={onReprocess}
        onStop={onStop}
        disabled={buttonProps.disabled}
      />
    </Box>
  )
}

const ProjectProcessingActions = ({
  projectId,
  processRunning,
  processInfo,
  ...buttonProps
}: {
  projectId: string
  processRunning: boolean
  processInfo: ProcessInfoProps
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

  return (
    <ProjectProcessingControl
      processRunning={processRunning}
      processInfo={processInfo}
      onReprocess={handleReprocessButton}
      onStop={handleStopProcessButton}
      {...buttonProps}
    />
  )
}

export default ProjectProcessingActions
