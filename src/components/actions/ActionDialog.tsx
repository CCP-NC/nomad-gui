import {Dialog, DialogContent, DialogTitle} from '@mui/material'

import {ActionSchema} from '../../hooks/useActions'
import {JSONObject} from '../../utils/types'
import ActionForm from './ActionForm'

export default function ActionDialog({
  action,
  open,
  onClose,
  formData,
  'data-testid': dataTestId,
}: {
  action: ActionSchema
  open: boolean
  onClose: () => void
  'data-testid'?: string
  formData?: JSONObject
}) {
  return (
    <Dialog
      open={open}
      maxWidth='md'
      onClose={onClose}
      aria-labelledby='modal-modal-title'
      aria-describedby='modal-modal-description'
      data-testid={dataTestId}
    >
      {action && <DialogTitle>{action.name}</DialogTitle>}
      <DialogContent>
        {action && (
          <ActionForm
            schema={action.json_schema}
            uiSchema={action.uiSchema}
            actionId={action.action_id}
            formData={formData}
            onCancel={onClose}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}
