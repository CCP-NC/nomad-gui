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

import useRoute from '../../components/routing/useRoute'
import useApi from '../../hooks/useApi'
import useAuth from '../../hooks/useAuth'
import {RestUserGroup, RestUserGroupEdit} from '../../models/groupTypes'

export default function CreateGroup() {
  const api = useApi()
  const {user} = useAuth()
  const {navigate} = useRoute()
  const [open, setOpen] = useState(false)
  const [groupName, setGroupName] = useState('')
  const [error, setError] = useState('')

  const handleOpen = () => {
    setGroupName('')
    setError('')
    setOpen(true)
  }
  const handleClose = () => setOpen(false)

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setGroupName(event.target.value)
  }

  const handleCreate = async () => {
    if (!user) {
      return
    }

    if (!api) {
      throw new Error('API is not available')
    }

    const editData: RestUserGroupEdit = {
      group_name: groupName,
      members_info: [{user_id: user.profile.sub, role: 'owner'}],
    }
    try {
      const response = await api.post(
        'groups',
        editData as Record<string, unknown>,
      )
      if (response) {
        const groupId = (response as RestUserGroup).group_id
        handleClose()
        navigate({path: `/groups/${groupId}`})
      }
    } catch {
      setError('An error occurred while creating the group.')
    }
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    handleCreate()
  }

  return (
    <>
      <Button variant='contained' onClick={handleOpen} disabled={!user}>
        Create New Group
      </Button>
      <Dialog open={open} onClose={handleClose} maxWidth='xs' fullWidth>
        <form onSubmit={handleSubmit}>
          <DialogTitle>Create New Group</DialogTitle>
          <DialogContent>
            <DialogContentText>
              Enter the name of the new group:
            </DialogContentText>
            <TextField
              sx={{mt: 1}}
              label={'Group Name'}
              size={'small'}
              type='string'
              value={groupName}
              onChange={handleInputChange}
              fullWidth
              autoFocus
            />
            {error && (
              <Alert sx={{mt: 1}} severity='error' onClose={() => setError('')}>
                {error}
              </Alert>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose}>Cancel</Button>
            <Button type='submit'>Create</Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  )
}
