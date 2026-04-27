import {ReactNode, useCallback, useState} from 'react'

import NewFolderDialog from './NewFolderDialog'

export interface UseNewFolderDialogProps {
  projectId: string
  targetPath: string
  onSuccess?: () => void
}

export function useNewFolderDialog({
  projectId,
  targetPath,
  onSuccess,
}: UseNewFolderDialogProps): {
  open: () => void
  dialog: ReactNode
} {
  const [isOpen, setIsOpen] = useState(false)
  return {
    open: useCallback(() => setIsOpen(true), []),
    dialog: (
      <NewFolderDialog
        open={isOpen}
        onClose={() => setIsOpen(false)}
        projectId={projectId}
        targetPath={targetPath}
        onSuccess={onSuccess}
      />
    ),
  }
}
