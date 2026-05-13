import {Alert, Box, CircularProgress, Divider, Stack, Typography} from '@mui/material'
import {Fragment, RefObject} from 'react'

import ActionEventStreamEventRow from './ActionEventStreamEventRow'
import type {DisplayEvent} from './actionEventStreamPanelUtils'
import {LIVE_COLOR} from './actionEventStreamPanelUtils'

type ActionEventStreamEventListProps = {
  countableEventCount: number
  displayEvents: DisplayEvent[]
  error: string | null
  expandedItems: Record<string, boolean>
  isCompleted: boolean
  onScroll: () => void
  onToggleExpanded: (key: string) => void
  scrollContainerRef: RefObject<HTMLDivElement | null>
  variant: 'panel' | 'fullscreen'
}

export default function ActionEventStreamEventList({
  countableEventCount,
  displayEvents,
  error,
  expandedItems,
  isCompleted,
  onScroll,
  onToggleExpanded,
  scrollContainerRef,
  variant,
}: ActionEventStreamEventListProps) {
  const isFullscreen = variant === 'fullscreen'

  return (
    <Box
      ref={scrollContainerRef}
      onScroll={onScroll}
      sx={
        isFullscreen
          ? {
              flex: 1,
              overflowY: 'auto',
              p: 3,
            }
          : {
              maxHeight: 300,
              overflowY: 'auto',
            }
      }
    >
      <Stack
        spacing={isFullscreen ? 1.5 : 0}
        sx={
          isFullscreen
            ? {maxWidth: 1200, mx: 'auto', width: '100%'}
            : undefined
        }
      >
        {displayEvents.length > 0 ? (
          displayEvents.map((item, index) =>
            isFullscreen ? (
              <Box
                key={item.key}
                sx={{
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 2,
                  backgroundColor: 'background.paper',
                  overflow: 'hidden',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
                  '&:hover': {
                    boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                    borderColor: 'divider',
                  },
                }}
              >
                <ActionEventStreamEventRow
                  item={item}
                  expanded={Boolean(expandedItems[item.key])}
                  onToggleExpanded={() => onToggleExpanded(item.key)}
                />
              </Box>
            ) : (
              <Fragment key={item.key}>
                <ActionEventStreamEventRow
                  item={item}
                  expanded={Boolean(expandedItems[item.key])}
                  onToggleExpanded={() => onToggleExpanded(item.key)}
                />
                {index < displayEvents.length - 1 && <Divider />}
              </Fragment>
            ),
          )
        ) : error && countableEventCount === 0 ? (
          <Box
            sx={
              isFullscreen
                ? {px: 2, py: 3, maxWidth: 600, mx: 'auto'}
                : {px: 2, py: 3}
            }
          >
            <Alert severity='warning' variant='outlined'>
              Lost the live event connection. The panel will keep
              auto-reconnecting.
            </Alert>
          </Box>
        ) : isCompleted && countableEventCount === 0 ? (
          <Stack
            alignItems='center'
            spacing={1.5}
            sx={{py: isFullscreen ? 12 : 6}}
          >
            <Typography
              variant={isFullscreen ? 'body1' : 'body2'}
              sx={{color: 'text.secondary'}}
            >
              This workflow completed without emitting events.
            </Typography>
          </Stack>
        ) : (
          <Stack
            alignItems='center'
            spacing={isFullscreen ? 2.5 : 2}
            sx={{py: isFullscreen ? 12 : 6}}
          >
            <CircularProgress
              size={isFullscreen ? 40 : 32}
              sx={{color: LIVE_COLOR}}
            />
            <Typography
              variant={isFullscreen ? 'body1' : 'body2'}
              sx={{color: 'text.secondary'}}
            >
              Waiting for workflow events...
            </Typography>
          </Stack>
        )}
      </Stack>
    </Box>
  )
}
