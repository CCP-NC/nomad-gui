import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  ListItemIcon,
  ListItemText,
  MenuItem,
} from '@mui/material'
import React, {useCallback, useEffect, useState} from 'react'

import {DeleteIcon} from '../../components/misc/icons'
import {UploadResponse} from '../../models/graphResponseModels'
import DeletingReferencesTable from './DeletingReferencesTable'
import {useDeleteUploadWithReferenceCheck} from './useDeleteUploadWithReferenceCheck'

interface DeleteUploadActionProps {
  upload: UploadResponse
}

export default function DeleteUploadAction({upload}: DeleteUploadActionProps) {
  const [openDialog, setOpenDialog] = useState(false)
  const {
    mutate,
    isPending,
    error,
    entryReferences,
    brokenEntries,
    checkReferences,
  } = useDeleteUploadWithReferenceCheck()

  useEffect(() => {
    if (openDialog) {
      checkReferences(upload.upload_id!)
    }
  }, [openDialog, checkReferences, upload.upload_id])

  const handleClick = useCallback(() => {
    setOpenDialog(true)
  }, [])

  const handleClose = useCallback(() => {
    if (!isPending) {
      setOpenDialog(false)
    }
  }, [isPending])

  const handleDelete = useCallback(() => {
    mutate(upload.upload_id!)
  }, [mutate, upload.upload_id])

  return (
    <>
      <MenuItem onClick={handleClick}>
        <ListItemIcon>
          <DeleteIcon fontSize='small' />
        </ListItemIcon>
        <ListItemText>Delete</ListItemText>
      </MenuItem>
      <Dialog open={openDialog} onClose={handleClose}>
        <DialogContent>
          <DialogContentText>
            <b>Please confirm deleting the upload</b>
          </DialogContentText>
          <DialogContentText>
            Are you sure you want to delete the upload {upload.upload_name}
            (ID: {upload.upload_id})? This action cannot be undone.
          </DialogContentText>
          <DeletingReferencesTable
            entryReferences={entryReferences}
            brokenEntries={brokenEntries}
          />
          {error && <Alert severity='error'>Failed to delete upload.</Alert>}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} autoFocus disabled={isPending}>
            Cancel
          </Button>
          <Button onClick={handleDelete} color='error' disabled={isPending}>
            {isPending ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
