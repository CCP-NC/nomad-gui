import {Box, CardMedia, IconButton} from '@mui/material'
import React from 'react'

import {getLogoUrl} from '../../assets/utils'
import {useNorthTools} from '../../hooks/useNorthTools'
import InfoCard from '../cards/InfoCard'
import {LaunchIcon} from '../misc/icons'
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

  if (!tool) {
    return
  }

  const {title, icon, short_description, name} = tool
  const state = toolStates[toolName]?.state

  return (
    <InfoCard
      height={145}
      title={title || name}
      description={short_description}
      avatar={
        <CardMedia
          component='img'
          image={getLogoUrl(icon)}
          alt='Tool Icon'
          sx={{height: 32, objectFit: 'contain', padding: 0}}
        />
      }
      actions={[
        <ToolDescriptionAction key='description' tool={tool} />,
        <IconButton
          key='open'
          color='primary'
          size='small'
          disabled={state !== 'running'}
          onClick={() => openTool(toolName)}
        >
          <LaunchIcon />
        </IconButton>,
        <ToolPinAction key='pin' onPin={onPin} />,
        <Box key='tool' sx={{flexGrow: 1}}>
          <NorthToolButtons toolName={toolName} />
        </Box>,
      ]}
    />
  )
})
