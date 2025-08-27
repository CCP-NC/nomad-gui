import {Button} from '@mui/material'
import {ButtonProps} from '@mui/material/Button'
import React from 'react'

import {useNorthTools} from '../../hooks/useNorthTools'

const launchButtonLabels: Record<string, string> = {
  stopped: 'Launch',
  starting: 'Launching...',
  running: 'Stop',
  stopping: 'Stopping...',
  error: 'Not available',
}

const LaunchButton = React.memo(function LaunchButton(props: ButtonProps) {
  return <Button color='primary' variant='contained' size='small' {...props} />
})

export const NorthToolButtons = React.memo(function NorthToolButton({
  toolName,
}: {
  toolName: string
}) {
  const {getTool, launchTool, stopTool, toolStates} = useNorthTools()
  const tool = getTool(toolName)
  const state = toolStates[toolName]?.state

  const handleLaunch = () => {
    if (state === 'running') {
      stopTool(toolName)
    } else if (state === 'stopped') {
      launchTool(toolName)
    }
  }

  return (
    <LaunchButton
      fullWidth
      name={tool.name}
      onClick={handleLaunch}
      disabled={state === 'starting' || state === 'stopping' || !state}
    >
      {state ? launchButtonLabels[state] : 'Not available'}
    </LaunchButton>
  )
})
