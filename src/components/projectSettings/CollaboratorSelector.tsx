import {
  Box,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Tab,
  Tabs,
} from '@mui/material'
import {SyntheticEvent, useState} from 'react'

import {GraphUserResponse, RestUserGroup} from '../../models/groupTypes'
import {
  UploadMemberRole,
  uploadMemberRoleOptions,
} from '../../models/uploadTypes'
import CollaboratorsTable from './CollaboratorsTable'
import {SearchGroup} from './SearchGroup'
import {SearchUser} from './SearchUser'

export type SelectedCollaborator = {
  role: UploadMemberRole
  info: GraphUserResponse
}
export type SelectedGroup = {role: UploadMemberRole; info: RestUserGroup}

type Props = {
  users: SelectedCollaborator[]
  groups: SelectedGroup[]
  onUsersChanged: (users: SelectedCollaborator[]) => void
  onGroupsChanged: (groups: SelectedGroup[]) => void
  defaultRole?: UploadMemberRole
  compactTable?: boolean
}

export default function CollaboratorSelector({
  users,
  groups,
  onUsersChanged,
  onGroupsChanged,
  defaultRole = 'reviewer',
  compactTable = false,
}: Props) {
  const [collaboratorType, setCollaboratorType] = useState<'users' | 'groups'>(
    'users',
  )
  const [collaboratorRole, setCollaboratorRole] =
    useState<UploadMemberRole>(defaultRole)
  const roles = Object.values(uploadMemberRoleOptions)

  const addUser = (user: GraphUserResponse) =>
    onUsersChanged([...users, {role: collaboratorRole, info: user}])
  const addGroup = (group: RestUserGroup) =>
    onGroupsChanged([...groups, {role: collaboratorRole, info: group}])

  return (
    <>
      <Tabs
        value={collaboratorType}
        onChange={(_event: SyntheticEvent, value: 'users' | 'groups') =>
          setCollaboratorType(value)
        }
        aria-label='Collaborator type'
        sx={{mb: 1}}
      >
        <Tab value='users' label='Add user' />
        <Tab value='groups' label='Add group' />
      </Tabs>
      <Box sx={{display: 'flex', alignItems: 'center', gap: 1}}>
        {collaboratorType === 'users' ? (
          <SearchUser
            autoFocus={false}
            selectedUser={null}
            onUserSelected={addUser}
            filter={users.map(({info}) => info)}
          />
        ) : (
          <SearchGroup
            autoFocus={false}
            selectedGroup={null}
            onGroupSelected={addGroup}
            filter={groups.map(({info}) => info)}
          />
        )}
        <FormControl sx={{minWidth: 120}}>
          <InputLabel id='collaborator-role-label'>Role</InputLabel>
          <Select
            labelId='collaborator-role-label'
            value={collaboratorRole}
            label='Role'
            onChange={(event) =>
              setCollaboratorRole(event.target.value as UploadMemberRole)
            }
          >
            {roles
              .filter((option) => !option.disabled)
              .map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
          </Select>
        </FormControl>
      </Box>
      <Box sx={{mt: 1}}>
        <CollaboratorsTable
          users={users}
          groups={groups}
          compact={compactTable}
          onUsersChanged={onUsersChanged}
          onGroupsChanged={onGroupsChanged}
        />
      </Box>
    </>
  )
}
