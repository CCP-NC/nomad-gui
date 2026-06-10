import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Link,
  Tooltip,
  Typography,
} from '@mui/material'
import React from 'react'
import useToggle from '../../hooks/useToggle'

import {Tool, useNorthTools} from '../../hooks/useNorthTools'
import Markdown from '../markdown/Markdown'
import {
  HelpIcon,
  LaunchIcon,
  PinIcon,
  PlayArrowIcon,
  StopIcon,
} from '../misc/icons'
import {RecentItemProps} from '../navigation/RecentItems'
import {useUserStorageEnabled} from '../userStorage/useUserStorage'
import useRecent from '../userStorage/useUserStorageRecent'

export function ToolDescriptionAction({tool}: {tool: Tool}) {
  const [isDescriptionOpen, toggleDescription] = useToggle(false)

  return (
    <>
      <Tooltip title={'About this tool'}>
        <span>
          <IconButton
            size='small'
            aria-label='about'
            onClick={toggleDescription}
          >
            <HelpIcon />
          </IconButton>
        </span>
      </Tooltip>

      {isDescriptionOpen && (
        <Dialog open onClose={toggleDescription} maxWidth='md' fullWidth>
          <DialogTitle>About {tool.title || tool.name}</DialogTitle>
          <DialogContent>
            <Typography sx={{mb: 2}}>
              {tool.short_description as string}
            </Typography>
            <Markdown content={tool.description as string} />
            {tool.maintainer && (
              <Typography variant='body1'>
                <b>Maintainer: </b>
                {tool.maintainer.map((m, index) => (
                  <>
                    {index > 0 && ', '}
                    <Link key={index} href={`mailto:${m.email}`}>
                      {m.name}
                    </Link>
                  </>
                ))}
              </Typography>
            )}
            {tool.file_extensions && tool.file_extensions.length > 0 && (
              <Typography variant='body1'>
                <b>File extensions: </b>
                <span>{tool.file_extensions.join(', ')}</span>
              </Typography>
            )}
          </DialogContent>
          <DialogActions>
            <Button aria-label='close' onClick={toggleDescription}>
              Close
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </>
  )
}

function useAddRecentTool() {
  const {add} = useRecent<RecentItemProps>('north.recent')
  const {getTool} = useNorthTools()

  return (toolName: string) => {
    const tool = getTool(toolName)
    add(toolName, {
      id: toolName,
      title: tool?.title || toolName,
      path: '',
      lastVisited: new Date(),
    })
  }
}

export function ToolOpenAction({toolName}: {toolName: string}) {
  const {openTool, toolStates} = useNorthTools()
  const state = toolStates[toolName]?.state
  const addRecent = useAddRecentTool()

  return (
    <Tooltip title={state === 'running' ? 'Open tool' : ''}>
      <span>
        <IconButton
          size='small'
          color='primary'
          disabled={state !== 'running'}
          onClick={(e: React.MouseEvent) => {
            e.stopPropagation()
            addRecent(toolName)
            openTool(toolName)
          }}
        >
          <LaunchIcon fontSize='small' />
        </IconButton>
      </span>
    </Tooltip>
  )
}

export function ToolLaunchStopAction({toolName}: {toolName: string}) {
  const {launchTool, stopTool, openTool, toolStates} = useNorthTools()
  const state = toolStates[toolName]?.state
  const addRecent = useAddRecentTool()

  const handleClick = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (state === 'running') {
      stopTool(toolName)
    } else if (state === 'stopped') {
      addRecent(toolName)
      await launchTool(toolName)
      openTool(toolName)
    }
  }

  if (state === 'starting' || state === 'stopping') {
    return (
      <IconButton size='small'>
        <CircularProgress size={20} />
      </IconButton>
    )
  }

  return (
    <Tooltip
      title={
        state === 'running'
          ? 'Stop tool'
          : state === 'stopped'
            ? 'Launch tool'
            : ''
      }
    >
      <span>
        <IconButton
          size='small'
          color={state === 'running' ? 'error' : 'primary'}
          disabled={!state}
          onClick={handleClick}
        >
          {state === 'running' ? (
            <StopIcon fontSize='small' />
          ) : (
            <PlayArrowIcon fontSize='small' />
          )}
        </IconButton>
      </span>
    </Tooltip>
  )
}

export function ToolPinAction({
  pinned,
  onPin,
}: {
  pinned?: boolean
  onPin?: () => void
}) {
  const enabled = useUserStorageEnabled()
  return (
    <Tooltip
      title={
        enabled ? (pinned ? 'Unpin tool' : 'Pin tool') : 'Sign in to pin tools'
      }
    >
      <span>
        <IconButton
          size='small'
          aria-label='pin'
          disabled={!enabled}
          color={pinned ? 'primary' : 'default'}
          onClick={() => onPin?.()}
        >
          <PinIcon />
        </IconButton>
      </span>
    </Tooltip>
  )
}
