import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Dialog,
  Divider,
  styled,
} from '@mui/material'
import {alpha, Theme} from '@mui/material/styles'
import {ReactNode, useEffect, useMemo, useRef, useState} from 'react'

import {ExpandMoreIcon} from '../misc/icons'
import ActionEventStreamEventList from './ActionEventStreamEventList'
import {buildDisplayEvents} from './actionEventStreamPanelUtils'
import type {ActionEventStreamStatus, ActionStreamRecord} from './useActionEventStream'

type HeaderRenderProps = {
  countableEventCount: number
  isCompleted: boolean
  isReconnecting: boolean
  summaryEndTime: string
  summaryStartTime: string
  summaryStatus: string
}

type BaseEventStreamPanelProps = {
  actions?: ReactNode
  error: string | null
  events: ActionStreamRecord[]
  renderAccordionHeader: (
    props: HeaderRenderProps & {actions?: ReactNode; onOpenFullscreen: () => void},
  ) => ReactNode
  renderFullscreenHeader: (
    props: HeaderRenderProps & {actions?: ReactNode; onClose: () => void},
  ) => ReactNode
  status: ActionEventStreamStatus
  summaryEndTime: string
  summaryStartTime: string
  summaryStatus: string
}

const RoundedAccordion = styled(Accordion)(({theme}) => ({
  borderRadius: Number(theme.shape.borderRadius) * 2,
  boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
  border: `1px solid ${theme.palette.divider}`,
  backgroundColor: alpha(theme.palette.divider, 0.02),
  overflow: 'hidden',
  '&:before': {
    display: 'none',
  },
  '&:first-of-type, &:last-of-type': {
    borderRadius: Number(theme.shape.borderRadius) * 2,
  },
}))

export default function BaseEventStreamPanel({
  actions,
  error,
  events,
  renderAccordionHeader,
  renderFullscreenHeader,
  status,
  summaryEndTime,
  summaryStartTime,
  summaryStatus,
}: BaseEventStreamPanelProps) {
  const countableEvents = useMemo(
    () => events.filter((record) => !record.event.terminal),
    [events],
  )
  const displayEvents = useMemo(() => buildDisplayEvents(events), [events])
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>({})
  const [followLatest, setFollowLatest] = useState(true)
  const [isCollapsed, setIsCollapsed] = useState(true)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [followLatestFullscreen, setFollowLatestFullscreen] = useState(true)
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const fullscreenScrollContainerRef = useRef<HTMLDivElement>(null)
  const latestSignature = `${events.length}:${displayEvents[displayEvents.length - 1]?.message.length ?? 0}`
  const isCompleted = status === 'completed'
  const isReconnecting = status === 'reconnecting'

  useEffect(() => {
    if (!followLatest) return
    const container = scrollContainerRef.current
    if (!container) return
    container.scrollTop = container.scrollHeight
  }, [followLatest, latestSignature])

  useEffect(() => {
    if (!isFullscreen || !followLatestFullscreen) return
    const container = fullscreenScrollContainerRef.current
    if (!container) return
    container.scrollTop = container.scrollHeight
  }, [followLatestFullscreen, isFullscreen, latestSignature])

  const handleScroll = () => {
    const container = scrollContainerRef.current
    if (!container) return
    const bottomGap =
      container.scrollHeight - container.scrollTop - container.clientHeight
    setFollowLatest(bottomGap < 24)
  }

  const handleFullscreenScroll = () => {
    const container = fullscreenScrollContainerRef.current
    if (!container) return
    const bottomGap =
      container.scrollHeight - container.scrollTop - container.clientHeight
    setFollowLatestFullscreen(bottomGap < 24)
  }

  const toggleExpandedItem = (key: string) => {
    setExpandedItems((current) => ({
      ...current,
      [key]: !current[key],
    }))
  }

  const headerProps: HeaderRenderProps = {
    countableEventCount: countableEvents.length,
    isCompleted,
    isReconnecting,
    summaryEndTime,
    summaryStartTime,
    summaryStatus,
  }

  return (
    <>
      <RoundedAccordion
        expanded={!isCollapsed}
        onChange={(_, expanded) => setIsCollapsed(!expanded)}
        disableGutters
      >
        <AccordionSummary
          expandIcon={<ExpandMoreIcon />}
          sx={(theme: Theme) => ({
            px: 2,
            py: 0.5,
            backgroundColor: alpha(theme.palette.divider, 0.04),
            '&:hover': {
              backgroundColor: alpha(theme.palette.divider, 0.08),
            },
            '& .MuiAccordionSummary-content': {
              margin: '12px 0',
              alignItems: 'center',
              width: '100%',
              minWidth: 0,
            },
          })}
        >
          {renderAccordionHeader({
            ...headerProps,
            actions,
            onOpenFullscreen: () => setIsFullscreen(true),
          })}
        </AccordionSummary>

        <AccordionDetails sx={{p: 0}}>
          <Divider />
          <Box
            sx={{
              p: 0,
              flex: 1,
              minHeight: 0,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <ActionEventStreamEventList
              countableEventCount={countableEvents.length}
              displayEvents={displayEvents}
              error={error}
              expandedItems={expandedItems}
              isCompleted={isCompleted}
              onScroll={handleScroll}
              onToggleExpanded={toggleExpandedItem}
              scrollContainerRef={scrollContainerRef}
              variant='panel'
            />
          </Box>
        </AccordionDetails>
      </RoundedAccordion>

      <Dialog
        fullScreen
        open={isFullscreen}
        onClose={() => setIsFullscreen(false)}
        PaperProps={{
          sx: {
            backgroundColor: 'background.default',
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
          },
        }}
      >
        {renderFullscreenHeader({
          ...headerProps,
          actions,
          onClose: () => setIsFullscreen(false),
        })}

        <Box
          sx={(theme: Theme) => ({
            flex: 1,
            minHeight: 0,
            display: 'flex',
            flexDirection: 'column',
            position: 'relative',
            backgroundColor: alpha(theme.palette.divider, 0.01),
          })}
        >
          <ActionEventStreamEventList
            countableEventCount={countableEvents.length}
            displayEvents={displayEvents}
            error={error}
            expandedItems={expandedItems}
            isCompleted={isCompleted}
            onScroll={handleFullscreenScroll}
            onToggleExpanded={toggleExpandedItem}
            scrollContainerRef={fullscreenScrollContainerRef}
            variant='fullscreen'
          />
        </Box>
      </Dialog>
    </>
  )
}
