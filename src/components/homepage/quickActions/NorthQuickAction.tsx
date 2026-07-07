import {Box} from '@mui/material'
import {useSuspenseQuery} from '@tanstack/react-query'

import {getNorthToolsOptions} from '../../../api/queries'
import useApi from '../../../api/useApi'
import {useNorthTools} from '../../../hooks/useNorthTools'
import {CodeIcon} from '../../misc/icons'
import {useAddRecentTool} from '../../north/useAddRecentTool'
import {useSnackbar} from '../../snackbar/useSnackbar'
import QuickActionCard from './QuickActionCard'

export type NorthQuickActionProps = {
  toolName: string
}

export default function NorthQuickAction({toolName}: NorthQuickActionProps) {
  const api = useApi()
  const {data: tools} = useSuspenseQuery(getNorthToolsOptions(api))
  const {launchTool, openTool, toolStates, getTool} = useNorthTools(tools)
  const {showError} = useSnackbar()
  const addRecent = useAddRecentTool()
  const tool = getTool(toolName)
  const state = toolStates?.[toolName]?.state
  const isPending = state === 'starting' || state === 'stopping'

  const handleClick = async () => {
    if (isPending) return
    try {
      addRecent(toolName)
      if (state != 'running') {
        await launchTool(toolName)
      }
      openTool(toolName)
    } catch (error) {
      showError(error)
    }
  }

  const icon = tool?.icon ? (
    <Box
      component='img'
      src={tool.icon}
      alt={toolName}
      sx={{height: 24, width: 24, objectFit: 'contain'}}
    />
  ) : (
    <CodeIcon />
  )

  return (
    <QuickActionCard
      icon={icon}
      label={`Open ${tool?.title || toolName}`}
      onClick={handleClick}
      progress={isPending ? true : undefined}
    />
  )
}
