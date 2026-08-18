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

import {
  GraphUserResponse,
  RestUserGroup,
  userGroupMemberRoleOptions,
} from '../../models/groupTypes'
import {uploadMemberRoleOptions} from '../../models/uploadTypes'
import CollaboratorsTable from './CollaboratorsTable'
import {SearchGroup} from './SearchGroup'
import {SearchUser} from './SearchUser'

export type SelectedCollaborator<TCollaboratorRole extends string = string> = {
  role: TCollaboratorRole
  info: GraphUserResponse
}
export type SelectedGroup<TCollaboratorRole extends string = string> = {
  role: TCollaboratorRole
  info: RestUserGroup
}

type Props<TCollaboratorRole extends string = string> = {
  users: SelectedCollaborator<TCollaboratorRole>[]
  groups: SelectedGroup<TCollaboratorRole>[]
  onUsersChanged?: (users: SelectedCollaborator<TCollaboratorRole>[]) => void
  onGroupsChanged?: (groups: SelectedGroup<TCollaboratorRole>[]) => void
  defaultRole?: string
  compactTable?: boolean
  showTable?: boolean
}

export default function CollaboratorSelector<
  TCollaboratorRole extends string = string,
>({
  users,
  groups,
  onUsersChanged,
  onGroupsChanged,
  defaultRole,
  compactTable = false,
  showTable = true,
}: Props<TCollaboratorRole>) {
  const hasUsers = onUsersChanged !== undefined
  const hasGroups = onGroupsChanged !== undefined
  const [collaboratorType, setCollaboratorType] = useState<'users' | 'groups'>(
    hasUsers ? 'users' : 'groups',
  )
  const roles =
    hasUsers && !hasGroups
      ? Object.values(userGroupMemberRoleOptions)
      : Object.values(uploadMemberRoleOptions)
  const enabledRoles = roles.filter((role) => !role.disabled)
  const [collaboratorRole, setCollaboratorRole] = useState<string>(
    defaultRole ?? enabledRoles.at(-1)?.value ?? '',
  )

  const addUser = (user: GraphUserResponse) =>
    onUsersChanged?.([
      ...users,
      {role: collaboratorRole as TCollaboratorRole, info: user},
    ])
  const addGroup = (group: RestUserGroup) =>
    onGroupsChanged?.([
      ...groups,
      {role: collaboratorRole as TCollaboratorRole, info: group},
    ])

  return (
    <>
      {hasUsers && hasGroups && (
        <Tabs
          value={collaboratorType}
          onChange={(_event: SyntheticEvent, value: 'users' | 'groups') =>
            setCollaboratorType(value)
          }
          aria-label='Collaborator type'
          sx={{mb: 1}}
        >
          {hasUsers && <Tab value='users' label='Add user' />}
          {hasGroups && <Tab value='groups' label='Add group' />}
        </Tabs>
      )}
      <Box sx={{display: 'flex', alignItems: 'center', gap: 1}}>
        {hasUsers && collaboratorType === 'users' ? (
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
        <FormControl sx={{minWidth: 160}}>
          <InputLabel id='collaborator-role-label'>Role</InputLabel>
          <Select
            labelId='collaborator-role-label'
            value={collaboratorRole}
            label='Role'
            onChange={(event) => setCollaboratorRole(event.target.value)}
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
      {showTable && (
        <Box sx={{mt: 1}}>
          <CollaboratorsTable
            users={users}
            groups={groups}
            compact={compactTable}
            roleOptions={roles}
            onUsersChanged={onUsersChanged ?? (() => {})}
            onGroupsChanged={onGroupsChanged ?? (() => {})}
          />
        </Box>
      )}
    </>
  )
}
