import {MenuItem} from '@mui/material'

import {DirectoryResponse, FileResponse} from '../../models/graphResponseModels'
import {OpenInNorthDialogParams} from './useOpenInNorthDialog'
import {useNorthLauncher} from './utils'

export interface OpenInNorthMenuItemsProps {
  data: DirectoryResponse | FileResponse
  path: string
  projectId: string
  openConfirmDialog: (params: OpenInNorthDialogParams) => void
  disabled?: boolean
}

/**
 * Renders the "Open in NORTH" section for the `xs` overflow menu in
 * `PageActions`: a section header followed by one `MenuItem` per available
 * tool. The confirmation dialog must be lifted by the caller (because
 * `PageActions`'s `Menu` unmounts its children on close); pass
 * `useOpenInNorthDialog`'s `open` as `openConfirmDialog` and render its
 * `dialog` at the page level.
 */
export default function OpenInNorthMenuItems({
  data,
  path,
  projectId,
  openConfirmDialog,
  disabled = false,
}: OpenInNorthMenuItemsProps) {
  const {options, toolStates, handleLaunch} = useNorthLauncher({
    data,
    path,
    projectId,
    openConfirmDialog,
  })

  if (options.length === 0) return null

  return (
    <>
      {options.map((toolName) => {
        const state = toolStates[toolName]?.state
        return (
          <MenuItem
            key={toolName}
            onClick={() => handleLaunch(toolName)}
            disabled={disabled}
          >
            {state == 'starting'
              ? `Launching ${toolName} ...`
              : `Open in ${toolName}`}
          </MenuItem>
        )
      })}
    </>
  )
}
