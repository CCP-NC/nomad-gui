import {useSuspenseQuery} from '@tanstack/react-query'

import {getNorthToolsOptions} from '../../../api/queries'
import useApi from '../../../api/useApi'
import {useNorthTools} from '../../../hooks/useNorthTools'
import {useAddRecentTool} from '../../north/useAddRecentTool'
import {useSnackbar} from '../../snackbar/useSnackbar'
import QuickActionCard from './QuickActionCard'
import {QuickActionProps} from './useQuickActions'

export type NorthQuickActionProps = QuickActionProps & {
  toolName: string
}

export default function NorthQuickAction({
  toolName,
  label,
  icon,
}: NorthQuickActionProps) {
  const api = useApi()
  const {data: tools} = useSuspenseQuery(getNorthToolsOptions(api))
  const {launchTool, openTool, toolStates} = useNorthTools(tools)
  const {showError} = useSnackbar()
  const addRecent = useAddRecentTool()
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

  return (
    <QuickActionCard
      icon={icon}
      label={label}
      onClick={handleClick}
      progress={isPending ? true : undefined}
    />
  )
}
