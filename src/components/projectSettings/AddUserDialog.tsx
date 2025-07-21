import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
} from '@mui/material'
import React, {useState} from 'react'

import {UserResponse} from '../../models/graphResponseModels'
import {Role} from './AccessControl'
import {SearchUser} from './SearchUser'

interface AddUserDialogProps {
  open: boolean
  onClose: () => void
  onUserSelected: (user: {role?: Role; info: UserResponse}) => void
  existingUsers: UserResponse[]
  withRole?: boolean
}

export default function AddUserDialog({
  open,
  onClose,
  onUserSelected,
  existingUsers,
  withRole = true,
}: AddUserDialogProps) {
  const [selectedUser, setSelectedUser] = useState<UserResponse | null>(null)
  const [role, setRole] = useState<Role>('coauthor')

  const handleUserSelect = (user: UserResponse) => {
    setSelectedUser(user)
  }

  const handleAdd = () => {
    if (selectedUser) {
      onUserSelected({role: withRole ? role : undefined, info: selectedUser})
      setSelectedUser(null)
      setRole('coauthor')
      onClose()
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth>
      <DialogTitle>Add User</DialogTitle>
      <DialogContent>
        <Box sx={{mt: 2, display: 'flex', alignItems: 'center', gap: 2}}>
          <SearchUser
            selectedUser={selectedUser}
            onUserSelected={handleUserSelect}
            filter={existingUsers}
          />
          {withRole && (
            <FormControl variant='outlined' sx={{minWidth: 120}}>
              <InputLabel id='role-label'>Role</InputLabel>
              <Select
                labelId='role-label'
                value={role}
                variant={'outlined'}
                onChange={(e) => setRole(e.target.value as Role)}
                label='Role'
              >
                <MenuItem value='coauthor'>Coauthor</MenuItem>
                <MenuItem value='reviewer'>Reviewer</MenuItem>
              </Select>
            </FormControl>
          )}
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button
          onClick={handleAdd}
          variant='contained'
          disabled={!selectedUser}
        >
          Add
        </Button>
      </DialogActions>
    </Dialog>
  )
}
