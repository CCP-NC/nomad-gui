import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Typography,
} from '@mui/material'
import {useNavigate} from '@tanstack/react-router'
import {useCallback, useState} from 'react'

import useApi from '../../hooks/useApi'
import {UploadResponse as ProjectResponse} from '../../models/graphResponseModels'
import {DeleteConfirmationDialog} from '../DeleteConfirmationDialog'
import {DeleteIcon} from '../misc/icons'

type DeleteProjectCardProps = {
  projectId?: string
  disabled?: boolean
}

export default function DeleteProjectCard({
  projectId,
  disabled,
}: DeleteProjectCardProps) {
  const api = useApi()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [error, setError] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const handleOpen = () => {
    setError(false)
    setOpen(true)
  }
  const handleClose = () => {
    setOpen(false)
    setIsDeleting(false)
  }

  const checkDeleteStatus = useCallback(
    (intervalId?: NodeJS.Timeout) => {
      api
        ?.get(`uploads/${projectId}`)
        .then((response) => {
          if (
            (response as {data: ProjectResponse}).data.current_process ===
            'delete_upload'
          ) {
            setIsDeleting(true)
          }
        })
        .catch((error) => {
          if (
            (error as {message: string})?.message ===
            'The specified upload_id was not found.'
          ) {
            if (intervalId) {
              clearInterval(intervalId)
            }
            setIsDeleting(false)
            handleClose()
            navigate({to: `/projects`})
          }
        })
    },
    [api, navigate, projectId],
  )

  const checkStatus = useCallback(() => {
    checkDeleteStatus()
    const intervalId = setInterval(() => {
      checkDeleteStatus(intervalId)
    }, 2000)

    setTimeout(() => {
      clearInterval(intervalId)
      setIsDeleting(false)
      setError(true)
    }, 30000)
  }, [checkDeleteStatus])

  const handleConfirmDelete = () => {
    api
      ?.delete(`uploads/${projectId}`)
      .then((status) => {
        if (status) {
          checkStatus()
        } else {
          setError(true)
        }
      })
      .catch(() => {
        setError(true)
      })
  }

  return (
    <>
      <Card>
        <CardContent>
          <Typography variant='h2' sx={{mb: 2}}>
            Delete Project
          </Typography>
          <Typography variant='body1' sx={{mb: 2}}>
            This action cannot be undone. All data will be permanently lost.
          </Typography>
          <Box display='flex' justifyContent='flex-end'>
            <Button
              variant='contained'
              color='error'
              startIcon={<DeleteIcon />}
              onClick={handleOpen}
              disabled={disabled || isDeleting}
              endIcon={
                isDeleting ? (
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
        error={error ? 'Unable to delete the project. Please try again.' : ''}
        title={'Delete Project'}
        placeholder={'Project Id'}
        isDeleting={isDeleting}
      />
    </>
  )
}
