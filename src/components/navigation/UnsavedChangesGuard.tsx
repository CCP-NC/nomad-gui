import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material'
import {useBlocker} from '@tanstack/react-router'
import {useState} from 'react'
import type {ReactNode} from 'react'

type UnsavedChangesGuardProps = {
  children: ReactNode
  isChanged: boolean
  isSaving?: boolean
  onDiscard: () => void
  onSave: () => Promise<boolean>
}

export default function UnsavedChangesGuard({
  children,
  isChanged,
  isSaving = false,
  onDiscard,
  onSave,
}: UnsavedChangesGuardProps) {
  const [isSavingAndLeaving, setIsSavingAndLeaving] = useState(false)
  const shouldBlock = () => isChanged
  const blocker = useBlocker({
    shouldBlockFn: shouldBlock,
    enableBeforeUnload: shouldBlock,
    withResolver: true,
  })

  const handleStay = () => {
    if (blocker.status === 'blocked') {
      blocker.reset()
    }
  }

  const handleDiscard = () => {
    if (blocker.status === 'blocked') {
      onDiscard()
      blocker.proceed()
    }
  }

  const handleSaveAndLeave = async () => {
    if (blocker.status === 'blocked') {
      setIsSavingAndLeaving(true)
      return onSave()
        .then((saved) => {
          if (saved) {
            blocker.proceed()
          }
          return saved
        })
        .catch(() => false)
        .finally(() => setIsSavingAndLeaving(false))
    }
  }

  return (
    <>
      {children}
      <Dialog
        open={blocker.status === 'blocked'}
        onClose={handleStay}
        maxWidth='xs'
        fullWidth
      >
        <DialogTitle>Save changes before leaving?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            You have unsaved changes. Do you want to save them or discard them
            before leaving?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={handleStay}
            variant='contained'
            sx={{
              backgroundColor: 'common.white',
              color: 'text.primary',
              border: '1px solid',
              borderColor: 'divider',
              '&:hover': {backgroundColor: 'grey.100'},
            }}
          >
            Cancel
          </Button>
          <Button onClick={handleDiscard} color='error' variant='contained'>
            Discard & leave
          </Button>
          <Button
            onClick={handleSaveAndLeave}
            variant='contained'
            disabled={isSaving || isSavingAndLeaving}
          >
            Save & leave
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
