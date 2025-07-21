import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  TextField,
} from '@mui/material'
import React, {useState} from 'react'

interface NameConfirmationDialogProps {
  open: boolean
  onClose: () => void
  content: string
  onSubmit: (inputName: string) => void
  expectedName?: string
  isDeleting?: boolean
  title: string
  placeholder: string
  error?: string
}

export function DeleteConfirmationDialog({
  open,
  onClose,
  content,
  onSubmit,
  expectedName,
  isDeleting,
  title,
  placeholder,
  error,
}: NameConfirmationDialogProps) {
  const [nameInput, setNameInput] = useState('')

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setNameInput(event.target.value)
  }

  const handleFormSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSubmit(nameInput)
  }

  const handleDialogClose = () => {
    setNameInput('')
    onClose()
  }

  return (
    <Dialog open={open} onClose={handleDialogClose}>
      <form onSubmit={handleFormSubmit}>
        <DialogTitle>{title}</DialogTitle>
        <DialogContent>
          <DialogContentText>{content}</DialogContentText>
          <TextField
            fullWidth
            sx={{mt: 2}}
            value={nameInput}
            onChange={handleChange}
            placeholder={placeholder}
          />
          {error && <Alert severity='error'>{error}</Alert>}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDialogClose}>Close</Button>
          <Button
            type='submit'
            disabled={nameInput !== expectedName || isDeleting}
            color='error'
            variant='contained'
            endIcon={
              isDeleting ? <CircularProgress size={20} color='inherit' /> : null
            }
          >
            Delete
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
