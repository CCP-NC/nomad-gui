import {IconButton, Tooltip} from '@mui/material'

import {ACTIONS, formatActionShortcut} from '../../shortcuts'
import {UndoIcon} from '../misc/icons'
import {useArchiveChanges} from './useArchive'

/**
 * Shows a button that undos the last change in the archive.
 */
export default function EditUndo() {
  const {undo, changeStack} = useArchiveChanges()
  const canUndo = changeStack.length > 0
  const shortcutHint = formatActionShortcut(ACTIONS.UNDO.id)

  const tooltipTitle = canUndo
    ? `Undo (${shortcutHint})`
    : `Nothing to undo (${shortcutHint})`

  return (
    <Tooltip title={tooltipTitle}>
      <span>
        <IconButton
          disabled={!canUndo}
          onClick={() => undo()}
          aria-label={`Undo (${shortcutHint})`}
        >
          <UndoIcon />
        </IconButton>
      </span>
    </Tooltip>
  )
}
