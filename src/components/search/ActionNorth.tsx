import {IconButton, Tooltip} from '@mui/material'
import jmespath from 'jmespath'
import {isArray} from 'lodash-es'

import useAuth from '../../hooks/useAuth'
import {useNorthTools} from '../../hooks/useNorthTools'
import {useTools} from '../../hooks/useTools'
import {parseJMESPath} from '../../legacy/utils'
import {LaunchIcon, RocketLaunchIcon} from '../misc/icons'
import {useOpenInNorthDialog} from '../north/useOpenInNorthDialog'

const actionIcons: Record<string, typeof LaunchIcon> = {
  rocket_launch: RocketLaunchIcon,
}

export interface ActionNorthConfig {
  tool_name: string
  filepath: string
  description?: string
  icon?: string
}

export interface ActionNorthProps<TData> {
  action: ActionNorthConfig
  data: TData
}

export default function ActionNorth<TData>({
  action,
  data,
}: ActionNorthProps<TData>) {
  const {isAuthenticated} = useAuth()
  const {data: tools} = useTools()
  const {getTool, getStatus, launchTool, openTool} = useNorthTools(tools)

  const {path, error} = parseJMESPath(action.filepath)
  let filepath =
    !error && path ? (jmespath.search(data, path) as unknown) : undefined
  filepath = isArray(filepath) ? filepath[0] : filepath
  const safeFilepath = typeof filepath === 'string' ? filepath : undefined

  const projectId = (data as {upload_id?: string} | undefined)?.upload_id

  const {open: openConfirmDialog, dialog} = useOpenInNorthDialog({
    path: safeFilepath ?? '',
    projectId,
  })

  const handleLaunch = async (e: React.MouseEvent) => {
    e.stopPropagation()
    const {state, uploadid_is_mounted} = await getStatus(
      action.tool_name,
      projectId,
    )
    if (state === 'stopped') {
      const {toolURL} = await launchTool(action.tool_name, projectId)
      await openTool(action.tool_name, safeFilepath, toolURL, projectId)
    } else if (uploadid_is_mounted === false) {
      openConfirmDialog({
        toolName: action.tool_name,
        message: `The project ${projectId} is not mounted. You need to stop the
        tool before relaunching it. Stopping the tool may cause loss of unsaved
        data.`,
        showStopOnly: true,
      })
    } else if (state === 'error') {
      openConfirmDialog({
        toolName: action.tool_name,
        message:
          'The tool has an error. You need to stop the tool before relaunching it. Stopping the tool may cause loss of unsaved data.',
        showStopOnly: false,
      })
    } else {
      openConfirmDialog({
        toolName: action.tool_name,
        message:
          'The tool is already running. Stopping it will delete any unsaved data.',
        showStopOnly: false,
      })
    }
  }

  const Icon = (action.icon && actionIcons[action.icon]) || LaunchIcon
  const toolAvailable = !!getTool(action.tool_name)

  const disabled = !toolAvailable || !safeFilepath || !isAuthenticated
  const tooltip = !toolAvailable
    ? `The tool "${action.tool_name}" is not available.`
    : !isAuthenticated
      ? 'You must be logged in to use this tool.'
      : !safeFilepath
        ? 'No file path found. Tool cannot be launched.'
        : action.description || `Open in ${action.tool_name}`

  return (
    <>
      <Tooltip title={tooltip}>
        <span>
          <IconButton
            aria-label={tooltip}
            onClick={handleLaunch}
            disabled={disabled}
          >
            <Icon />
          </IconButton>
        </span>
      </Tooltip>
      {dialog}
    </>
  )
}
