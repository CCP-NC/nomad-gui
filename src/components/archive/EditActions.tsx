import {Box} from '@mui/material'
import {useLayoutEffect, useRef} from 'react'
import {createPortal} from 'react-dom'

import {useOptionalEdit} from './EditProvider'
import EditRedo from './EditRedo'
import EditSave from './EditSave'
import EditUndo from './EditUndo'

/** A Data card supplies a destination for the Overview's single set of controls. */
export function EditActionsHeader() {
  const edit = useOptionalEdit()
  const registerHeaderActions = edit?.registerHeaderActions
  const containerRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const element = containerRef.current
    if (element) return registerHeaderActions?.(element)
  }, [registerHeaderActions])

  return edit ? <Box ref={containerRef} /> : null
}

/** Prefer a section header, with a toolbar fallback for layouts without one. */
export default function EditActions({
  placement = 'header',
}: {
  placement?: 'header' | 'fallback'
}) {
  const edit = useOptionalEdit()
  if (!edit) return null

  const actions = (
    <Box sx={{display: 'flex', alignItems: 'center', gap: 0.5}}>
      <EditUndo />
      <EditRedo />
      <EditSave />
    </Box>
  )

  // Move the same controls into the Data header; header registration must
  // never hide both the header controls and their toolbar fallback.
  return placement === 'fallback' && edit.headerActionsElement
    ? createPortal(actions, edit.headerActionsElement)
    : actions
}
