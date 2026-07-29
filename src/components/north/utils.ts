import {useCallback, useMemo} from 'react'

import {ToolStateData, useNorthTools} from '../../hooks/useNorthTools'
import {useTools} from '../../hooks/useTools'
import {DirectoryResponse, FileResponse} from '../../models/graphResponseModels'
import {OpenInNorthDialogParams} from './useOpenInNorthDialog'

export interface UseNorthLauncherProps {
  data: DirectoryResponse | FileResponse
  path: string
  projectId: string
  openConfirmDialog: (params: OpenInNorthDialogParams) => void
}

export interface UseNorthLauncherResult {
  options: string[]
  toolStates: Record<string, ToolStateData>
  handleLaunch: (toolName: string) => Promise<void>
}

/**
 * Shared launch flow for NORTH tools used by both `OpenInNorthButton` (md
 * SplitButton trigger) and `OpenInNorthMenuItems` (xs overflow-menu trigger).
 * Computes the list of tools available for the current data/path, and returns
 * a click handler that either launches the tool directly or asks the caller's
 * confirmation dialog when the tool is already running.
 */
export function useNorthLauncher({
  data,
  path,
  projectId,
  openConfirmDialog,
}: UseNorthLauncherProps): UseNorthLauncherResult {
  const type = data.m_is
  const {data: tools} = useTools()
  const {launchTool, toolStates, openTool, getStatus, getToolsByExtensions} =
    useNorthTools(tools)

  const options = useMemo(() => {
    const extensions: string[] = []
    if (type === 'File') {
      const extension = path.split('.').pop()
      if (extension) {
        extensions.push(extension)
      }
    } else {
      for (const [key, value] of Object.entries(data)) {
        if (
          typeof value === 'object' &&
          key !== 'm_response' &&
          key !== 'm_is'
        ) {
          const match = key.match(/\.([^.]+)$/)
          if (match) extensions.push(match[1])
        }
      }
    }
    return getToolsByExtensions([...new Set(extensions)])
  }, [data, type, path, getToolsByExtensions])

  const handleLaunch = useCallback(
    async (toolName: string) => {
      const {state, uploadid_is_mounted} = await getStatus(toolName, projectId)
      if (state === 'stopped') {
        const {toolURL} = await launchTool(toolName, projectId)
        openTool(toolName, path, toolURL, projectId)
      } else if (uploadid_is_mounted === false) {
        openConfirmDialog({
          toolName,
          message: `The project ${projectId} is not mounted. You need to stop the tool
          before relaunching it. Stopping the tool may cause loss of unsaved
          data.`,
          showStopOnly: true,
        })
      } else {
        openConfirmDialog({
          toolName,
          message:
            'The tool is already running. Stopping it will delete any unsaved data.',
          showStopOnly: false,
        })
      }
    },
    [projectId, path, getStatus, launchTool, openTool, openConfirmDialog],
  )

  return {options, toolStates, handleLaunch}
}
