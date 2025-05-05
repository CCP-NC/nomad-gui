import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  TextField,
} from '@mui/material'
import {useState} from 'react'
import {navigate} from 'wouter/use-location'

import useApi from '../../hooks/useApi'
import {GroupResponse} from '../../models/graphResponseModels'

interface DeleteGroupProps {
  groupData?: GroupResponse
}

export function DeleteGroup({groupData}: DeleteGroupProps) {
  const api = useApi()

  const [NameCheck, setIdCheck] = useState('')
  const [error, setError] = useState('')

  const [open, setOpen] = useState(false)
  const handleOpen = () => {
    setError('')
    setIdCheck('')
    setOpen(true)
  }
  const handleClose = () => setOpen(false)

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setIdCheck(event.target.value)
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    handleDelete()
  }

  const handleDelete = async () => {
    if (!api) {
      setError('API is not available.')
      return
    }

    if (!groupData?.group_id) {
      setError('Cannot determine group id.')
      return
    }

    try {
      const success = await api.delete(`groups/${groupData.group_id}`)
      if (success) {
        navigate('/groups')
      }
    } catch {
      setError('An error occurred while deleting the group.')
    }
  }

  return (
    <>
      <Button variant='contained' color='warning' onClick={handleOpen}>
        Delete Group
      </Button>
      <Dialog open={open} onClose={handleClose}>
        <form onSubmit={handleSubmit}>
          <DialogTitle>Delete Group</DialogTitle>
          <DialogContent>
            <DialogContentText>
              To delete the group, write its name ({groupData?.group_name}) in
              the text field below.
            </DialogContentText>
            <TextField
              fullWidth
              sx={{mt: 2}}
              value={NameCheck}
              onChange={handleInputChange}
              placeholder='Group Name'
            />
            {error && <Alert severity='error'>{error}</Alert>}
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose}>Close</Button>
            <Button
              type='submit'
              disabled={NameCheck !== groupData?.group_name}
            >
              Delete
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  )
}
