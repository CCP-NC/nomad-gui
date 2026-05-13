import {
  Box,
  Chip,
  CircularProgress,
  IconButton,
  Stack,
  Typography,
} from '@mui/material'
import {alpha, Theme} from '@mui/material/styles'
import {Fragment, type MouseEvent, type ReactNode} from 'react'

import LiveIndicator from '../misc/LiveIndicator'
import {
  CloseIcon,
  FailedIcon,
  FullscreenIcon,
  ProcessingIcon,
  SuccessIcon,
} from '../misc/icons'
import {
  capitalizeFirstLetter,
  formatDurationLabel,
  formatTimeLabel,
} from './actionEventStreamPanelUtils'

type StatusConfig = {
  bg: string
  color: string
  icon: ReactNode
}

type ActionEventStreamSummaryProps = {
  countableEventCount: number
  isCompleted: boolean
  isReconnecting: boolean
  summaryEndTime: string
  summaryStartTime: string
  summaryStatus: string
}

type ActionEventStreamAccordionHeaderProps = ActionEventStreamSummaryProps & {
  actions?: ReactNode
  onOpenFullscreen: () => void
}

type ActionEventStreamFullscreenHeaderProps = Omit<
  ActionEventStreamSummaryProps,
  'countableEventCount'
> & {
  actionId: string
  actions?: ReactNode
  instanceId: string
  onClose: () => void
}

function getStatusConfig(summaryStatus: string): StatusConfig {
  const normalized = summaryStatus.toLowerCase()

  if (normalized === 'failed' || normalized === 'error') {
    return {
      bg: '#FDECEC',
      color: '#B42318',
      icon: <FailedIcon sx={{fontSize: 16}} />,
    }
  }

  if (normalized === 'completed' || normalized === 'success') {
    return {
      bg: '#E7F6EC',
      color: '#1E7A45',
      icon: <SuccessIcon sx={{fontSize: 16}} />,
    }
  }

  return {
    bg: '#EEF5FF',
    color: '#2E75D6',
    icon: <ProcessingIcon sx={{fontSize: 16}} />,
  }
}

function StatusIndicator({
  isCompleted,
  isReconnecting,
  size,
  summaryStatus,
}: {
  isCompleted: boolean
  isReconnecting: boolean
  size: 'compact' | 'fullscreen'
  summaryStatus: string
}) {
  const statusConfig = getStatusConfig(summaryStatus)

  if (isCompleted) {
    const dimension = size === 'compact' ? 28 : 32

    return (
      <Box
        sx={{
          width: dimension,
          height: dimension,
          borderRadius: '50%',
          backgroundColor: statusConfig.bg,
          color: statusConfig.color,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {statusConfig.icon}
      </Box>
    )
  }

  if (isReconnecting) {
    return (
      <CircularProgress
        size={size === 'compact' ? 14 : 16}
        sx={{color: 'text.secondary', flexShrink: 0}}
      />
    )
  }

  return <LiveIndicator size={size === 'compact' ? 10 : 12} />
}

function SummaryChip({
  countableEventCount,
  isReconnecting,
  summaryEndTime,
  summaryStartTime,
}: Pick<
  ActionEventStreamSummaryProps,
  'countableEventCount' | 'isReconnecting' | 'summaryEndTime' | 'summaryStartTime'
>) {
  const label = isReconnecting
    ? 'Reconnecting'
    : countableEventCount > 0
      ? `${countableEventCount} events · ${formatDurationLabel(summaryStartTime, summaryEndTime)}`
      : 'Waiting'

  return (
    <Chip
      size='small'
      label={label}
      onClick={(event: MouseEvent<HTMLDivElement>) => event.stopPropagation()}
      sx={(theme: Theme) => ({
        backgroundColor: alpha(theme.palette.divider, 0.08),
        fontWeight: 500,
      })}
    />
  )
}

export function ActionEventStreamAccordionHeader({
  actions,
  countableEventCount,
  isCompleted,
  isReconnecting,
  onOpenFullscreen,
  summaryEndTime,
  summaryStartTime,
  summaryStatus,
}: ActionEventStreamAccordionHeaderProps) {
  return isCompleted ? (
    <Stack
      direction='row'
      spacing={1.5}
      alignItems='center'
      justifyContent='space-between'
      sx={{width: '100%', pr: 1}}
    >
      <Stack direction='row' spacing={1.5} alignItems='center'>
        <StatusIndicator
          isCompleted={isCompleted}
          isReconnecting={isReconnecting}
          size='compact'
          summaryStatus={summaryStatus}
        />
        <Box>
          <Typography
            variant='subtitle1'
            sx={{
              fontWeight: 700,
              color: 'text.primary',
            }}
          >
            {capitalizeFirstLetter(summaryStatus)}
          </Typography>
          <Typography
            variant='caption'
            sx={{color: 'text.secondary', display: 'block'}}
          >
            {formatTimeLabel(summaryStartTime)} to{' '}
            {formatTimeLabel(summaryEndTime)}
          </Typography>
        </Box>
      </Stack>
      <Stack direction='row' spacing={1} alignItems='center'>
        {actions ? <Fragment>{actions}</Fragment> : null}
        <Chip
          size='small'
          label={`${countableEventCount} events · ${formatDurationLabel(summaryStartTime, summaryEndTime)}`}
          onClick={(event: MouseEvent<HTMLDivElement>) => event.stopPropagation()}
          sx={(theme: Theme) => ({
            backgroundColor: alpha(theme.palette.divider, 0.08),
            fontWeight: 500,
          })}
        />
        <IconButton
          size='small'
          sx={{color: 'text.secondary'}}
          onClick={(event: MouseEvent<HTMLButtonElement>) => {
            event.stopPropagation()
            onOpenFullscreen()
          }}
        >
          <FullscreenIcon sx={{fontSize: 20}} />
        </IconButton>
      </Stack>
    </Stack>
  ) : (
    <Stack
      direction='row'
      spacing={1.5}
      alignItems='center'
      justifyContent='space-between'
      sx={{width: '100%', pr: 1}}
    >
      <Stack direction='row' spacing={1.5} alignItems='center'>
        <StatusIndicator
          isCompleted={isCompleted}
          isReconnecting={isReconnecting}
          size='compact'
          summaryStatus={summaryStatus}
        />
        <Typography
          variant='subtitle1'
          sx={{fontWeight: 700, color: 'text.primary'}}
        >
          {isReconnecting ? 'Reconnecting' : 'Live Events'}
        </Typography>
      </Stack>

      <Stack direction='row' spacing={1} alignItems='center'>
        {actions ? <Fragment>{actions}</Fragment> : null}
        <SummaryChip
          countableEventCount={countableEventCount}
          isReconnecting={isReconnecting}
          summaryEndTime={summaryEndTime}
          summaryStartTime={summaryStartTime}
        />
        <IconButton
          size='small'
          sx={{color: 'text.secondary'}}
          onClick={(event: MouseEvent<HTMLButtonElement>) => {
            event.stopPropagation()
            onOpenFullscreen()
          }}
        >
          <FullscreenIcon sx={{fontSize: 20}} />
        </IconButton>
      </Stack>
    </Stack>
  )
}

export function ActionEventStreamFullscreenHeader({
  actionId,
  actions,
  instanceId,
  isCompleted,
  isReconnecting,
  onClose,
  summaryEndTime,
  summaryStartTime,
  summaryStatus,
}: ActionEventStreamFullscreenHeaderProps) {
  return (
    <Box
      sx={(theme: Theme) => ({
        px: 3,
        py: 2,
        borderBottom: '1px solid',
        borderColor: 'divider',
        backgroundColor: alpha(theme.palette.divider, 0.02),
      })}
    >
      <Stack
        direction={{xs: 'column', sm: 'row'}}
        spacing={2}
        alignItems={{xs: 'flex-start', sm: 'center'}}
        justifyContent='space-between'
      >
        <Stack direction='row' spacing={2} alignItems='center'>
          <StatusIndicator
            isCompleted={isCompleted}
            isReconnecting={isReconnecting}
            size='fullscreen'
            summaryStatus={summaryStatus}
          />
          <Box>
            <Typography variant='h6' sx={{fontWeight: 700}}>
              {isCompleted
                ? `Workflow Complete: ${capitalizeFirstLetter(summaryStatus)}`
                : isReconnecting
                  ? 'Reconnecting Live Stream'
                  : 'Live Workflow Event Stream'}
            </Typography>
            <Typography
              variant='caption'
              sx={{color: 'text.secondary', fontFamily: 'monospace'}}
            >
              Action ID: {actionId} | Instance ID: {instanceId}
            </Typography>
          </Box>
        </Stack>

        <Stack direction='row' spacing={2} alignItems='center'>
          {actions ? <Fragment>{actions}</Fragment> : null}
          <Typography
            variant='body2'
            sx={{color: 'text.secondary', display: {xs: 'none', md: 'block'}}}
          >
            {formatTimeLabel(summaryStartTime)} to {formatTimeLabel(summaryEndTime)} (
            {formatDurationLabel(summaryStartTime, summaryEndTime)})
          </Typography>
          <IconButton
            onClick={onClose}
            sx={(theme: Theme) => ({
              color: 'text.secondary',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 1.5,
              p: 1,
              '&:hover': {
                backgroundColor: alpha(theme.palette.action.hover, 0.05),
              },
            })}
          >
            <CloseIcon sx={{fontSize: 20}} />
          </IconButton>
        </Stack>
      </Stack>
    </Box>
  )
}
