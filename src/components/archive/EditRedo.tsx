import {IconButton, Tooltip} from '@mui/material'

import {ACTIONS, formatActionShortcut} from '../../shortcuts'
import {RedoIcon} from '../misc/icons'
import {useArchiveChanges} from './useArchive'

/**
 * Shows a button that redoes the last undone change in the archive.
 */
export default function EditRedo() {
  const {redo, redoStack} = useArchiveChanges()
  const canRedo = redoStack.length > 0
  const shortcutHint = formatActionShortcut(ACTIONS.REDO.id)

  const tooltipTitle = canRedo
    ? `Redo (${shortcutHint})`
    : `Nothing to redo (${shortcutHint})`

  return (
    <Tooltip title={tooltipTitle}>
      <span>
        <IconButton
          disabled={!canRedo}
          onClick={() => redo()}
          aria-label={`Redo (${shortcutHint})`}
        >
          <RedoIcon />
        </IconButton>
      </span>
    </Tooltip>
  )
}
