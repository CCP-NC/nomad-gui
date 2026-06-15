import {Box, Collapse, LinearProgress, Stack, Typography} from '@mui/material'
import {Theme, alpha} from '@mui/material/styles'
import {useEffect, useRef, useState} from 'react'

import {
  ExpandMoreIcon,
  InfoIcon,
  NotesIcon,
  SuccessIcon,
  WarningIcon,
} from '../misc/icons'
import type {DisplayEvent} from './actionEventStreamPanelUtils'
import {formatTimeLabel} from './actionEventStreamPanelUtils'
import type {ActionStreamRecord} from './useActionEventStream'

type ActionEventStreamEventRowProps = {
  item: DisplayEvent
  expanded: boolean
  onToggleExpanded: () => void
}

function EventGlyph({record}: {record: ActionStreamRecord}) {
  const backgroundColor = (theme: Theme) => {
    if (record.event.severity === 'error')
      return alpha(theme.palette.error.main, 0.1)
    if (record.event.severity === 'warning')
      return alpha(theme.palette.warning.main, 0.1)
    if (record.event.severity === 'success')
      return alpha(theme.palette.success.main, 0.1)
    if (record.event.type === 'output_delta')
      return alpha(theme.palette.secondary.main, 0.1)
    return alpha(theme.palette.info.main, 0.1)
  }

  const color = (theme: Theme) => {
    if (record.event.severity === 'error') return theme.palette.error.dark
    if (record.event.severity === 'warning') return theme.palette.warning.dark
    if (record.event.severity === 'success') return theme.palette.success.dark
    if (record.event.type === 'output_delta')
      return theme.palette.secondary.dark
    return theme.palette.info.dark
  }

  const icon =
    record.event.severity === 'success' ? (
      <SuccessIcon sx={{fontSize: 16}} />
    ) : record.event.severity === 'warning' ? (
      <WarningIcon sx={{fontSize: 16}} />
    ) : record.event.type === 'output_delta' ? (
      <NotesIcon sx={{fontSize: 16}} />
    ) : (
      <InfoIcon sx={{fontSize: 16}} />
    )

  return (
    <Box
      sx={{
        width: 24,
        height: 24,
        borderRadius: '50%',
        backgroundColor,
        color,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      {icon}
    </Box>
  )
}

export default function ActionEventStreamEventRow({
  item,
  expanded,
  onToggleExpanded,
}: ActionEventStreamEventRowProps) {
  const summaryRef = useRef<HTMLDivElement>(null)
  const [isTruncated, setIsTruncated] = useState(false)

  useEffect(() => {
    const checkTruncation = () => {
      if (summaryRef.current) {
        setIsTruncated(
          summaryRef.current.scrollWidth > summaryRef.current.clientWidth,
        )
      }
    }

    checkTruncation()
    window.addEventListener('resize', checkTruncation)
    return () => window.removeEventListener('resize', checkTruncation)
  }, [item.message])

  const messageText = item.message ?? ''
  const hasNewlines = messageText.includes('\n')
  const hasExpandableContent = Boolean(
    messageText && (hasNewlines || isTruncated),
  )
  const eventTypeName = item.event.name || item.event.type
  const progress =
    typeof item.event.progress === 'number'
      ? Math.min(100, Math.max(0, item.event.progress))
      : null

  return (
    <Box
      onClick={hasExpandableContent ? onToggleExpanded : undefined}
      sx={{
        px: 2,
        py: 1,
        cursor: hasExpandableContent ? 'pointer' : 'default',
        '&:hover': hasExpandableContent
          ? {
              backgroundColor: (theme: Theme) =>
                alpha(theme.palette.action.hover, 0.04),
            }
          : undefined,
      }}
    >
      <Stack direction='row' spacing={1.5} alignItems='center'>
        <EventGlyph record={{offset: item.offset, event: item.event}} />
        <Typography
          variant='body2'
          sx={{
            fontWeight: 600,
            color: 'text.secondary',
            whiteSpace: 'nowrap',
            flexShrink: 0,
            fontFamily: 'monospace',
            fontSize: '0.8125rem',
            textTransform: 'lowercase',
          }}
        >
          {eventTypeName}
        </Typography>
        <Stack sx={{flex: 1, minWidth: 0}} spacing={0.5}>
          <Typography
            ref={summaryRef}
            variant='body2'
            sx={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              lineHeight: 1.5,
              color: 'text.primary',
            }}
          >
            {messageText}
          </Typography>
          {progress !== null && (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                width: '100%',
                maxWidth: 250,
              }}
            >
              <LinearProgress
                aria-label={`${eventTypeName} progress`}
                variant='determinate'
                value={progress}
                sx={{flex: 1, height: 4, borderRadius: 2}}
              />
              <Typography variant='caption' color='text.secondary'>
                {Math.round(progress)}%
              </Typography>
            </Box>
          )}
        </Stack>
        <Typography
          variant='body2'
          sx={{
            color: 'text.secondary',
            whiteSpace: 'nowrap',
            flexShrink: 0,
            fontSize: '0.8125rem',
          }}
        >
          {formatTimeLabel(item.event.timestamp)}
        </Typography>
        <ExpandMoreIcon
          sx={{
            transform:
              expanded && hasExpandableContent
                ? 'rotate(180deg)'
                : 'rotate(0deg)',
            transition: 'transform 0.2s',
            color: 'text.secondary',
            fontSize: 18,
            flexShrink: 0,
            visibility: hasExpandableContent ? 'visible' : 'hidden',
          }}
        />
      </Stack>

      {hasExpandableContent && (
        <Collapse in={expanded} timeout={200}>
          <Box
            sx={{
              mt: 1,
              pt: 1,
              borderTop: '1px solid',
              borderColor: 'divider',
              fontFamily: 'monospace',
              fontSize: '0.8125rem',
              whiteSpace: 'pre-wrap',
              overflowWrap: 'anywhere',
              color: 'text.primary',
            }}
          >
            {messageText}
          </Box>
        </Collapse>
      )}
    </Box>
  )
}
