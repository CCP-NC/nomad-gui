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

import {RestUserGroup} from '../../models/groupTypes'
import {UploadMemberRole} from '../../models/uploadTypes'
import {SearchGroup} from './SearchGroup'

interface AddGroupDialogProps {
  open: boolean
  onClose: () => void
  onGroupSelected: (user: {
    role?: UploadMemberRole
    info: RestUserGroup
  }) => void
  existingGroups: RestUserGroup[]
  withRole?: boolean
}

export default function AddGroupDialog({
  open,
  onClose,
  onGroupSelected,
  existingGroups,
  withRole = true,
}: AddGroupDialogProps) {
  const [selectedGroup, setSelectedGroup] = useState<RestUserGroup | null>(null)
  const [role, setRole] = useState<UploadMemberRole>('coauthor')

  const handleGroupSelect = (group: RestUserGroup) => {
    setSelectedGroup(group)
  }

  const handleAdd = () => {
    if (selectedGroup) {
      onGroupSelected({role: withRole ? role : undefined, info: selectedGroup})
      setSelectedGroup(null)
      setRole('coauthor')
      onClose()
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth>
      <DialogTitle>Add Group</DialogTitle>
      <DialogContent>
        <Box sx={{mt: 2, display: 'flex', alignItems: 'center', gap: 2}}>
          <SearchGroup
            selectedGroup={selectedGroup}
            onGroupSelected={handleGroupSelect}
            filter={existingGroups}
          />
          {withRole && (
            <FormControl variant='outlined' sx={{minWidth: 120}}>
              <InputLabel id='role-label'>Role</InputLabel>
              <Select
                labelId='role-label'
                value={role}
                variant={'outlined'}
                onChange={(e) => setRole(e.target.value as UploadMemberRole)}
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
          disabled={!selectedGroup}
        >
          Add
        </Button>
      </DialogActions>
    </Dialog>
  )
}
