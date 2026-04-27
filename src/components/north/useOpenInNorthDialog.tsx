import {ReactNode, useCallback, useState} from 'react'

import OpenInNorthDialog from './OpenInNorthDialog'

export interface UseOpenInNorthDialogProps {
  path: string
}

export interface OpenInNorthDialogParams {
  toolName: string
  message: string
  showStopOnly: boolean
}

export function useOpenInNorthDialog({path}: UseOpenInNorthDialogProps): {
  open: (params: OpenInNorthDialogParams) => void
  dialog: ReactNode
} {
  const [params, setParams] = useState<OpenInNorthDialogParams | null>(null)
  return {
    open: useCallback((p: OpenInNorthDialogParams) => setParams(p), []),
    dialog: (
      <OpenInNorthDialog
        open={!!params}
        onClose={() => setParams(null)}
        toolName={params?.toolName ?? ''}
        message={params?.message ?? ''}
        showStopOnly={params?.showStopOnly ?? false}
        path={path}
      />
    ),
  }
}
