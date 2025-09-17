import {Dialog, DialogContent} from '@mui/material'

import {ActionSchema} from '../../hooks/useActions'
import ActionForm from './ActionForm'

export default function ActionDialog({
  action,
  open,
  onClose,
}: {
  action: ActionSchema
  open: boolean
  onClose: () => void
}) {
  return (
    <Dialog
      open={open}
      maxWidth='md'
      onClose={onClose}
      aria-labelledby='modal-modal-title'
      aria-describedby='modal-modal-description'
    >
      <DialogContent>
        {action && (
          <ActionForm schema={action.json_schema} actionId={action.action_id} />
        )}
      </DialogContent>
    </Dialog>
  )
}
