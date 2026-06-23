import {
  Alert,
  Box,
  Button,
  CircularProgress,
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
import {UploadResponse as ProjectResponse} from '../../models/graphResponseModels'
import DeletingReferencesTable from './DeletingReferencesTable'
import {useDeleteProjectWithReferenceCheck} from './useDeleteProjectWithReferenceCheck'

interface DeleteProjectActionProps {
  project: ProjectResponse
}

export default function DeleteProjectAction({
  project,
}: DeleteProjectActionProps) {
  const [openDialog, setOpenDialog] = useState(false)

  const {
    mutate,
    isPending,
    error,
    isError,
    entryReferences,
    brokenEntries,
    checkReferences,
  } = useDeleteProjectWithReferenceCheck()

  useEffect(() => {
    if (openDialog) {
      checkReferences(project.upload_id!)
    }
  }, [openDialog, checkReferences, project.upload_id])

  const handleClick = useCallback(() => {
    setOpenDialog(true)
  }, [])

  const handleClose = useCallback(() => {
    if (!isPending) {
      setOpenDialog(false)
    }
  }, [isPending])

  const handleDelete = useCallback(() => {
    mutate(
      {projectId: project.upload_id!},
      {
        onSuccess: () => {
          setOpenDialog(false)
        },
      },
    )
  }, [mutate, project.upload_id])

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
            <b>{isPending ? 'Deleting project in progress...' : 'Please confirm deleting the project.'}</b>
          </DialogContentText>
          <DialogContentText>
            Are you sure you want to delete the project {project.upload_name}
            (ID: {project.upload_id})? This action cannot be undone.
          </DialogContentText>
          {isPending && (
            <Box display='flex' justifyContent='center' sx={{my: 2}}>
              <CircularProgress size={30} />
            </Box>
          )}
          {!isPending && (
            <DeletingReferencesTable
              entryReferences={entryReferences}
              brokenEntries={brokenEntries}
            />
          )}
          {isError && (
            <Alert severity='error' sx={{mt: 2}}>
              {(error as Error)?.message || 'Failed to delete project.'}
            </Alert>
          )}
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
