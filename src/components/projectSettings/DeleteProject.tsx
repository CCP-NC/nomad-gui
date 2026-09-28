import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Typography,
} from '@mui/material'
import {useNavigate} from '@tanstack/react-router'
import {useEffect, useState} from 'react'

import {useDeleteProject} from '../../api/mutations'
import {DeleteConfirmationDialog} from '../DeleteConfirmationDialog'
import {DeleteIcon} from '../misc/icons'

type DeleteProjectCardProps = {
  projectId?: string
  disabled?: boolean
  note?: string
}

export default function DeleteProjectCard({
  projectId,
  disabled,
  note,
}: DeleteProjectCardProps) {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const deleteMutation = useDeleteProject()

  const handleOpen = () => {
    setOpen(true)
  }
  const handleClose = () => {
    if (!deleteMutation.isPending) {
      setOpen(false)
    }
  }

  const handleConfirmDelete = () => {
    deleteMutation.mutate(
      {projectId: projectId!},
      {
        onSuccess: () => {
          setOpen(false)
        },
      },
    )
  }

  // Close the dialog on this page first, then navigate. The project layout is
  // keep-alive: leaving in the same tick freezes the tree while MUI's portaled
  // dialog is still open, so it would stay on screen after the route change.
  useEffect(() => {
    if (open || !deleteMutation.isSuccess) {
      return
    }
    void navigate({to: '/projects'})
  }, [deleteMutation.isSuccess, navigate, open])

  return (
    <>
      <Card>
        <CardContent>
          <Typography variant='body1' sx={{mb: 2}}>
            This action cannot be undone. All data will be permanently lost.
          </Typography>
          {note && (
            <Typography variant='body2' color='text.secondary'>
              {note}
            </Typography>
          )}
          <Box display='flex' justifyContent='flex-end'>
            <Button
              variant='contained'
              color='error'
              startIcon={<DeleteIcon />}
              onClick={handleOpen}
              disabled={disabled || deleteMutation.isPending}
              endIcon={
                deleteMutation.isPending ? (
                  <CircularProgress size={20} color='inherit' />
                ) : null
              }
            >
              Delete Project
            </Button>
          </Box>
        </CardContent>
      </Card>
      <DeleteConfirmationDialog
        open={open}
        content={`To delete the project, write its id (${projectId}) in the text field below.`}
        onClose={handleClose}
        onSubmit={handleConfirmDelete}
        expectedName={projectId}
        error={
          deleteMutation.isError
            ? 'Unable to delete the project. Please try again.'
            : ''
        }
        title={'Delete Project'}
        placeholder={'Project Id'}
        isDeleting={deleteMutation.isPending}
      />
    </>
  )
}
