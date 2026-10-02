import {ReactNode, useCallback, useState} from 'react'

import AddIncludedEntriesDialog from './IncludedEntriesDialog '

export interface UseIncludedEntriesDialogProps {
  projectId: string
}

export function useIncludedEntriesDialog({
  projectId,
}: UseIncludedEntriesDialogProps): {open: () => void; dialog: ReactNode} {
  const [isOpen, setIsOpen] = useState(false)
  return {
    open: useCallback(() => setIsOpen(true), []),
    dialog: (
      <AddIncludedEntriesDialog
        open={isOpen}
        onClose={() => setIsOpen(false)}
        projectId={projectId}
      />
    ),
  }
}
