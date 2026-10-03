import {IconButton} from '@mui/material'

import {RedoIcon} from '../misc/icons'
import {useArchiveChanges} from './useArchive'

/**
 * Shows a button that redoes the last undone change in the archive.
 */
export default function EditRedo() {
  const {redo, redoStack} = useArchiveChanges()

  return (
    <IconButton
      aria-label='Redo'
      disabled={redoStack.length === 0}
      onClick={() => redo()}
    >
      <RedoIcon />
    </IconButton>
  )
}
