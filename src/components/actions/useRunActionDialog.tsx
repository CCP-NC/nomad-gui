import {ReactNode, useCallback, useState} from 'react'

import {JSONObject} from '../../utils/types'
import RunActionDialog from './RunActionDialog'

export interface UseRunActionDialogProps {
  initialActionId?: string
  initialFormData?: JSONObject
  initialActionInstanceId?: string
  uploadId?: string
}

export function useRunActionDialog({
  initialActionId,
  initialFormData,
  initialActionInstanceId,
  uploadId,
}: UseRunActionDialogProps = {}): {open: () => void; dialog: ReactNode} {
  const [isOpen, setIsOpen] = useState(false)
  return {
    open: useCallback(() => setIsOpen(true), []),
    dialog: (
      <RunActionDialog
        open={isOpen}
        onClose={() => setIsOpen(false)}
        initialActionId={initialActionId}
        initialFormData={initialFormData}
        initialActionInstanceId={initialActionInstanceId}
        uploadId={uploadId}
      />
    ),
  }
}
