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

import {UserResponse as GraphUserResponse} from '../../models/graphResponseModels'
import {Option} from '../../models/misc'
import {SearchUser} from './SearchUser'

interface AddUserDialogProps<RoleType extends string> {
  open: boolean
  onClose: () => void
  onUserSelected: (user: {role: RoleType; info: GraphUserResponse}) => void
  existingUsers: GraphUserResponse[]
  roleOptions: {[K in RoleType]: Option<K>}
  defaultRole: RoleType
}

export default function AddUserDialog<RoleType extends string>({
  open,
  onClose,
  onUserSelected,
  existingUsers,
  roleOptions,
  defaultRole,
}: AddUserDialogProps<RoleType>) {
  const [selectedUser, setSelectedUser] = useState<GraphUserResponse | null>(
    null,
  )
  const [role, setRole] = useState<RoleType>(defaultRole)

  const handleUserSelect = (user: GraphUserResponse) => {
    setSelectedUser(user)
  }

  const handleAdd = () => {
    if (selectedUser) {
      onUserSelected({role, info: selectedUser})
      setSelectedUser(null)
      setRole(defaultRole)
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
          {Object.keys(roleOptions).length > 1 && (
            <FormControl variant='outlined' sx={{minWidth: 120}}>
              <InputLabel id='role-label'>Role</InputLabel>
              <Select
                labelId='role-label'
                value={role}
                variant={'outlined'}
                onChange={(e) => setRole(e.target.value as RoleType)}
                label='Role'
              >
                {(Object.values(roleOptions) as Option<RoleType>[])
                  .filter((o) => !o.disabled)
                  .map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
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
