import {
  Box,
  Card,
  CardContent,
  CardHeader,
  CardMedia,
  Chip,
  Stack,
  Typography,
} from '@mui/material'
import React from 'react'

import {State, useNorthTools} from '../../hooks/useNorthTools'
import {NORTHIcon} from '../misc/icons'
import {
  ToolDescriptionAction,
  ToolLaunchStopAction,
  ToolOpenAction,
  ToolPinAction,
} from './ToolActions'

export type NorthToolCardProps = {
  /** Tool name (id). */
  toolName: string
  /** Whether the tool is currently pinned. */
  pinned?: boolean
  /** Callback when the pin action is clicked. */
  onPin?: () => void
}

const STATE_CHIP_COLOR: Record<
  State,
  'default' | 'success' | 'warning' | 'error'
> = {
  running: 'success',
  starting: 'warning',
  stopping: 'warning',
  stopped: 'default',
  error: 'error',
}

/**
 * Card representation of a NORTH tool — used by the grid view on the NORTH
 * page. Shows the tool icon, title, "NORTH tool" subheader, current state,
 * a short description, and launch/open/pin/info actions.
 */
export const NORTHToolCard = React.memo(function NORTHToolCard({
  toolName,
  pinned,
  onPin,
}: NorthToolCardProps) {
  const {getTool, toolStates} = useNorthTools()
  const tool = getTool(toolName)

  if (!tool) return null

  const {title, icon, short_description, name} = tool
  const state = toolStates[toolName]?.state

  return (
    <Card sx={{display: 'flex', flexDirection: 'column', height: '100%'}}>
      <CardHeader
        sx={{pb: 0.5, alignItems: 'flex-start'}}
        avatar={
          icon ? (
            <CardMedia
              component='img'
              image={icon}
              alt=''
              sx={{height: 32, width: 32, objectFit: 'contain'}}
            />
          ) : (
            <NORTHIcon color='primary' />
          )
        }
        title={
          <Typography variant='h3' sx={{lineHeight: 1.2, mt: -0.5}}>
            {title || name}
          </Typography>
        }
        subheader={
          <Typography variant='caption' color='text.secondary'>
            NORTH tool
          </Typography>
        }
        action={
          state ? (
            <Chip
              size='small'
              label={state}
              color={STATE_CHIP_COLOR[state]}
              variant='filled'
              sx={{borderRadius: 10}}
            />
          ) : null
        }
      />
      <CardContent sx={{pt: 1, pb: 1, flexGrow: 1}}>
        <Typography
          variant='body2'
          color='text.secondary'
          sx={{
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {short_description}
        </Typography>
      </CardContent>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-end',
          px: 1,
          pb: 1,
        }}
      >
        <Stack direction='row' spacing={0.5}>
          <ToolDescriptionAction tool={tool} />
          <ToolOpenAction toolName={toolName} />
          <ToolLaunchStopAction toolName={toolName} />
          <ToolPinAction pinned={pinned} onPin={onPin} />
        </Stack>
      </Box>
    </Card>
  )
})

export default NORTHToolCard
