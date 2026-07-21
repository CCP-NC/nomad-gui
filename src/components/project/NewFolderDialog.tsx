import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Input,
} from '@mui/material'
import {useEffect, useState} from 'react'

import {useCreateNewFolder} from '../../api/mutations'
import {useProjectAutoReprocess} from './useProjectAutoReprocess'

export interface NewFolderDialogProps {
  open: boolean
  onClose: () => void
  projectId: string
  targetPath: string
  onSuccess?: () => void
}

export default function NewFolderDialog({
  open,
  onClose,
  projectId,
  targetPath,
  onSuccess,
}: NewFolderDialogProps) {
  const [inputValue, setInputValue] = useState('')
  const [autoReprocessEnabled] = useProjectAutoReprocess()
  const {mutate, isPending} = useCreateNewFolder(projectId)
  const createActionDisabled = inputValue.trim() === '' || isPending

  const handleCreateFolder = () => {
    mutate(
      {
        targetPath,
        folderName: inputValue,
        triggerProcessing: autoReprocessEnabled,
      },
      {
        onSuccess: () => {
          onSuccess?.()
          onClose()
        },
      },
    )
  }

  useEffect(() => {
    if (!open) {
      setInputValue('')
    }
  }, [open])

  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle>Create new folder</DialogTitle>
      <DialogContent sx={{paddingX: 4, paddingBottom: 1}}>
        <Input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !createActionDisabled) {
              handleCreateFolder()
            }
          }}
          fullWidth
          sx={{marginBottom: 1, minWidth: '350px'}}
          autoFocus
          placeholder='Folder Name'
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={handleCreateFolder} disabled={createActionDisabled}>
          Create Folder
        </Button>
      </DialogActions>
    </Dialog>
  )
}
