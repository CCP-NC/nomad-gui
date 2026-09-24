import {
  Box,
  Button,
  ButtonProps,
  CircularProgress,
  Divider,
  FormControlLabel,
  Popover,
  Step,
  StepContent,
  Stepper,
  SvgIcon,
  Switch,
  Tooltip,
  Typography,
} from '@mui/material'
import {StepIconProps} from '@mui/material/StepIcon'
import StepLabel from '@mui/material/StepLabel'
import {Theme} from '@mui/material/styles'
import {useTheme} from '@mui/material/styles'
import React, {useCallback, useState} from 'react'

import {useProjectProcess, useProjectStopProcessing} from '../../api/mutations'
import AutoOffIconSvg from '../../assets/icons/auto-off-icon-V2.svg?react'
import AutoOnIconSvg from '../../assets/icons/auto-on-icon-V2.svg?react'
import {
  ArrowDropDownIcon,
  ProcessingIcon,
  StopIcon,
  SuccessIcon,
  WarningIcon,
} from '../../components/misc/icons'
import {useErrors} from '../../legacy/components/errors'
import {formatDate} from '../../utils/date'
import {useProjectAutoReprocess} from './useProjectAutoReprocess'

const STOP_PENDING_ONLY_ERROR =
  'This functionality is only available when upload process state is pending.'

function getErrorMessage(error: unknown): string | undefined {
  if (error instanceof Error) {
    return error.message
  }

  if (
    error &&
    typeof error === 'object' &&
    'message' in error &&
    typeof (error as {message?: unknown}).message === 'string'
  ) {
    return (error as {message: string}).message
  }

  return undefined
}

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
  autoReprocessEnabled: boolean
  onAutoReprocessChange: (enabled: boolean) => void
  disableAutoReprocess: boolean
}

interface ProjectProcessingControlProps extends ButtonProps {
  processRunning: boolean
  processInfo: ProcessInfoProps
  autoReprocessEnabled: boolean
  onAutoReprocessChange: (enabled: boolean) => void
  onReprocess: () => void
  onStop: () => void
}

function getProcessingStatusColors(theme: Theme, state: string) {
  if (state === 'success') return theme.status.success
  if (state === 'failure') return theme.status.error
  return theme.status.primary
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
        summary: `Processing completed${info.complete_time ? ` at ${formatDate(info.complete_time)}` : ''}.`,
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

function ProcessStateIcon({
  active,
  className,
  ...stepIconProps
}: StepIconProps) {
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
        sx={{
          fontSize: 20,
          color: (theme: Theme) => theme.status.success.text,
        }}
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
  autoReprocessEnabled,
  onAutoReprocessChange,
  disableAutoReprocess,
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
  const matchingDone = state !== 'running' || activeProcess > 0
  const parsingDone = state !== 'running' || activeProcess > 1
  const cleanupDone = state !== 'running'
  const stepErrors: Record<string, boolean> = {
    matching: matchingDone && (info.n_entries ?? 0) === 0,
    parsing: parsingDone && failedEntries > 0,
    cleanup: cleanupDone && (info.errors?.length ?? 0) > 0,
  }
  const theme = useTheme()
  const statusColors = getProcessingStatusColors(theme, state)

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
      <Box sx={{p: 2, minWidth: 380, maxWidth: 380}}>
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
              borderColor: statusColors.border,
              backgroundColor: statusColors.background,
              color: statusColors.text,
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
            <Typography sx={{fontSize: '0.875rem', color: 'inherit'}}>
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
              <StepLabel
                slots={{stepIcon: ProcessStateIcon}}
                error={stepErrors[label]}
              >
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
        <Divider sx={{mt: 1.5, mb: 1}} />
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Box sx={{mr: 1}}>
            <Typography sx={{fontSize: '0.875rem', fontWeight: 700}}>
              Auto Reprocessing
            </Typography>
            <Typography
              sx={{fontSize: '0.75rem', color: 'text.secondary', mt: 0.25}}
            >
              Automatically reprocesses when project contents change, for
              example when files are added.
            </Typography>
          </Box>
          <FormControlLabel
            sx={{mr: 0, ml: 1}}
            label=''
            control={
              <Switch
                checked={autoReprocessEnabled}
                onChange={(event) =>
                  onAutoReprocessChange(event.target.checked)
                }
                disabled={disableAutoReprocess}
              />
            }
          />
        </Box>
        <Box sx={{display: 'flex', flexDirection: 'column', mt: 1}}>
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
  autoReprocessEnabled,
  onAutoReprocessChange,
  onReprocess,
  onStop,
  ...buttonProps
}: ProjectProcessingControlProps) {
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [detailsAnchorEl, setDetailsAnchorEl] = useState<HTMLElement | null>(
    null,
  )

  const theme = useTheme()

  const processState = (
    processRunning ? 'RUNNING' : processInfo?.process_status || 'PENDING'
  ).toLowerCase()

  const handleCloseProcessDetails = () => {
    setDetailsOpen(false)
    setDetailsAnchorEl(null)
  }

  const processStateAttributes = getStateAttributes(processState, processInfo)
  const canStopProcessing =
    processRunning || processInfo?.process_status?.toLowerCase() === 'pending'
  const quickActionLabel = canStopProcessing ? 'Stop processing' : 'Reprocess'
  const AutoReprocessStatusIcon = autoReprocessEnabled
    ? AutoOnIconSvg
    : AutoOffIconSvg

  const statusColors = getProcessingStatusColors(theme, processState)

  const processingActionSx = {
    textTransform: 'none',
    color: statusColors.text,
    backgroundColor: statusColors.background,
    '&:hover': {
      backgroundColor: statusColors.background,
    },
    '&.Mui-disabled': {
      backgroundColor: statusColors.background,
      color: theme.palette.action.disabled,
    },
  }

  const handleOpenDetails = (event: React.MouseEvent<HTMLElement>) => {
    setDetailsAnchorEl(event.currentTarget)
    setDetailsOpen(true)
  }

  return (
    <Box sx={{display: 'flex', alignItems: 'center'}}>
      <Box
        data-testid='project-processing-action'
        sx={(theme: Theme) => {
          const statusColors = getProcessingStatusColors(theme, processState)

          return {
            boxShadow: 2,
            display: 'inline-flex',
            alignItems: 'stretch',
            borderRadius: '24px',
            overflow: 'hidden',
            border: '1px solid',
            borderColor: statusColors.border,
            '& .MuiDivider-root': {
              backgroundColor: statusColors.border,
            },
          }
        }}
      >
        <Tooltip title='Show processing details'>
          <Button
            aria-label={processStateAttributes.label}
            onClick={handleOpenDetails}
            endIcon={<ArrowDropDownIcon />}
            startIcon={
              <Box sx={{display: 'flex', alignItems: 'center', gap: 1, ml: 1}}>
                <SvgIcon
                  component={AutoReprocessStatusIcon}
                  inheritViewBox
                  fontSize='small'
                  data-testid='project-auto-reprocess-indicator-inline'
                  sx={{
                    color: statusColors.text,
                    opacity: autoReprocessEnabled ? 1 : 0.5,
                    '& path, & rect': {
                      fill: 'currentColor',
                    },
                  }}
                />
                <ProcessStateIcon
                  active={processState === 'running'}
                  completed={
                    processState === 'success' || processState === 'failure'
                  }
                  error={processState === 'failure'}
                  icon=''
                />
              </Box>
            }
            sx={{
              ...processingActionSx,
              px: 1,
            }}
            disabled={buttonProps.disabled}
          >
            <Box component='span' sx={{minWidth: '4.2rem'}}>
              {processStateAttributes.label}
            </Box>
          </Button>
        </Tooltip>
        <Divider orientation='vertical' flexItem />
        <Tooltip title={quickActionLabel}>
          <Button
            {...buttonProps}
            onClick={canStopProcessing ? onStop : onReprocess}
            aria-label={quickActionLabel}
            sx={(theme: Theme) => ({
              ...processingActionSx,
              minWidth: 36,
              pl: 0.75,
              pr: 1,
              ...(processState !== 'running' && {
                backgroundColor: 'transparent',
                '&:hover': {
                  backgroundColor: 'transparent',
                },
                '&.Mui-disabled': {
                  backgroundColor: 'transparent',
                },
                ...(typeof buttonProps.sx === 'function'
                  ? buttonProps.sx(theme)
                  : buttonProps.sx),
              }),
            })}
          >
            {canStopProcessing ? (
              <StopIcon fontSize='small' />
            ) : (
              <ProcessingIcon fontSize='small' />
            )}
          </Button>
        </Tooltip>
      </Box>
      <ProcessingDetailsDialog
        open={detailsOpen}
        onClose={handleCloseProcessDetails}
        info={processInfo}
        state={processState}
        anchorEl={detailsAnchorEl}
        autoReprocessEnabled={autoReprocessEnabled}
        onAutoReprocessChange={onAutoReprocessChange}
        disableAutoReprocess={Boolean(buttonProps.disabled)}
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
  const [autoReprocessEnabled, setAutoReprocessEnabled] =
    useProjectAutoReprocess()

  const handleMutationError = useCallback(
    (error: unknown) => {
      const message = getErrorMessage(error)
      if (message?.includes(STOP_PENDING_ONLY_ERROR)) {
        return
      }

      // Some routes are not wrapped in the legacy error provider.
      // Guard the callback to avoid surfacing an uncaught promise rejection.
      try {
        ;(raiseError as (err: unknown) => void)(error)
      } catch {
        // No-op: avoid throwing from the error handler path.
      }
    },
    [raiseError],
  )

  const handleReprocessButton = () => {
    processMutation.mutate(undefined, {onError: handleMutationError})
  }

  const handleStopProcessButton = () => {
    stopProcessingMutation.mutate(undefined, {onError: handleMutationError})
  }

  return (
    <ProjectProcessingControl
      processRunning={processRunning}
      processInfo={processInfo}
      autoReprocessEnabled={autoReprocessEnabled}
      onAutoReprocessChange={setAutoReprocessEnabled}
      onReprocess={handleReprocessButton}
      onStop={handleStopProcessButton}
      {...buttonProps}
    />
  )
}

export default ProjectProcessingActions
