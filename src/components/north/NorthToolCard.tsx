import {
  Box,
  Card,
  CardHeader,
  CardMedia,
  Chip,
  IconButton,
  Typography,
} from '@mui/material'
import React from 'react'

import {useNorthTools} from '../../hooks/useNorthTools'
import {AssessmentIcon as DefaultIcon, LaunchIcon} from '../misc/icons'
import {NorthToolButtons} from './NorthToolButtons'
import {ToolDescriptionAction, ToolPinAction} from './ToolActions'

export const NorthToolCard = React.memo(function NorthToolCard({
  toolName,
  onPin,
}: {
  toolName: string
  onPin?: () => void
}) {
  const {getTool, openTool, toolStates} = useNorthTools()
  const tool = getTool(toolName)
  const {title, icon, short_description, name} = tool
  const state = toolStates[toolName]?.state

  return (
    <Card
      sx={{
        height: 300,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <Box>
        {icon ? (
          <CardMedia
            component='img'
            image={`/${icon}`}
            alt='Tool Icon'
            sx={{height: 120, objectFit: 'contain', padding: 2}}
          />
        ) : (
          <Box
            sx={{
              height: 120,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <DefaultIcon sx={{fontSize: 80}} />
          </Box>
        )}
        <CardHeader
          title={
            <Typography variant='h3'>
              <b>{title || name}</b>
            </Typography>
          }
          subheader={short_description}
          action={
            state === 'running' && (
              <Chip size='small' color='primary' label='running' />
            )
          }
          sx={{paddingBottom: 0}}
        />
      </Box>
      <Box sx={{padding: 2, display: 'flex', mt: 'auto'}}>
        <Box sx={{flexGrow: 1}}>
          <NorthToolButtons toolName={toolName} />
        </Box>
        <IconButton
          color='primary'
          size='small'
          disabled={state !== 'running'}
          onClick={() => openTool(toolName)}
        >
          <LaunchIcon />
        </IconButton>
        <ToolPinAction onPin={onPin} />
        <ToolDescriptionAction tool={tool} />
      </Box>
    </Card>
  )
})
