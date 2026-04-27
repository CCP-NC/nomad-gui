import {ReactNode, useCallback, useState} from 'react'

import CreateEntryDialog from './CreateEntryDialog'

export interface UseCreateEntryDialogProps {
  projectId: string
  path?: string
}

export function useCreateEntryDialog({
  projectId,
  path,
}: UseCreateEntryDialogProps): {open: () => void; dialog: ReactNode} {
  const [isOpen, setIsOpen] = useState(false)
  return {
    open: useCallback(() => setIsOpen(true), []),
    dialog: (
      <CreateEntryDialog
        open={isOpen}
        onClose={() => setIsOpen(false)}
        projectId={projectId}
        path={path}
      />
    ),
  }
}
