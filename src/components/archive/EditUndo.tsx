import {IconButton} from '@mui/material'

import {UndoIcon} from '../misc/icons'
import {useArchiveChanges} from './useArchive'

/**
 * Shows a button that redoes the last undone change in the archive.
 */
export default function EditUndo() {
  const {undo, changeStack} = useArchiveChanges()

  return (
    <IconButton
      aria-label='Undo'
      disabled={changeStack.length === 0}
      onClick={() => undo()}
    >
      <UndoIcon />
    </IconButton>
  )
}
