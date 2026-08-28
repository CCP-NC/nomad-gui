import {ReactNode, Suspense, lazy, useCallback, useState} from 'react'

import {JSONObject} from '../../utils/types'

const LazyRunActionDialog = lazy(() => import('./RunActionDialog'))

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
    dialog: isOpen ? (
      <Suspense fallback={null}>
        <LazyRunActionDialog
          open
          onClose={() => setIsOpen(false)}
          initialActionId={initialActionId}
          initialFormData={initialFormData}
          initialActionInstanceId={initialActionInstanceId}
          uploadId={uploadId}
        />
      </Suspense>
    ) : null,
  }
}
