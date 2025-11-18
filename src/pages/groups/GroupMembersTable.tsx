import {IconButton, MenuItem, Select, Tooltip} from '@mui/material'
import {MRT_TableInstance} from 'material-react-table'
import {useCallback, useMemo} from 'react'

import {RemoveIcon} from '../../components/misc/icons'
import {ColumnDef} from '../../components/table/ControlledDataTable'
import PlainDataTable from '../../components/table/PlainDataTable'
import Id from '../../components/values/primitives/Id'
import {MembersInfo, UserGroupResponse} from '../../models/graphResponseModels'
import {
  GraphUserGroupMembersInfo,
  GroupMembersTableData,
  UserGroupMemberRole,
  userGroupMemberRoleOptions as roleOptions,
} from '../../models/groupTypes'

function graphUserGroupMembersInfoToMembersTableData(
  membersInfo: MembersInfo,
): GroupMembersTableData[] {
  if (membersInfo.some((m) => m.user?.name == undefined)) {
    throw new Error(
      'Element without user.name in members_info.' +
        JSON.stringify(membersInfo),
    )
  }
  if (membersInfo.some((m) => m.role == undefined)) {
    throw new Error('Element without user.role in members_info.')
  }

  return (
    membersInfo.map((m) => ({
      userId: m.user_id ?? crypto.randomUUID(),
      name: m.user!.name!,
      affiliation: m.user?.affiliation ?? '',
      role: m.role!,
    })) ?? []
  )
}

interface GroupMembersTableProps {
  groupData: UserGroupResponse
  editable?: boolean
  setMembersInfo: (newMembersData: GraphUserGroupMembersInfo) => void
}

export function GroupMembersTable({
  groupData,
  setMembersInfo: setMembersData,
  editable = false,
}: GroupMembersTableProps) {
  if (groupData.members_info == undefined) {
    throw new Error('members_info in groupData not defined.')
  }

  const membersTableData = useMemo(
    () => graphUserGroupMembersInfoToMembersTableData(groupData.members_info!),
    [groupData],
  )

  const handleGroupMemberRoleChange = useCallback(
    (userId: string, newRole: UserGroupMemberRole) => {
      setMembersData(
        groupData.members_info?.map((member) =>
          member.user_id === userId ? {...member, role: newRole} : member,
        ) ?? [],
      )
    },
    [groupData, setMembersData],
  )

  function toolbarSelectActions(
    table: MRT_TableInstance<GroupMembersTableData>,
  ) {
    const handleRemoveMembers = () => {
      const userIdsToRemove = table
        .getSelectedRowModel()
        .rows.filter((row) => row.getValue('role') !== 'owner')
        .map((row) => row.getValue('userId'))
      const newMembers = groupData.members_info?.filter(
        (member) => !userIdsToRemove.includes(member.user_id),
      )
      setMembersData(newMembers ?? [])
      table.resetRowSelection()
    }

    return (
      <>
        <Tooltip arrow title='Remove selected members'>
          <IconButton onClick={handleRemoveMembers} color='inherit'>
            <RemoveIcon />
          </IconButton>
        </Tooltip>
      </>
    )
  }

  const columns = useMemo<ColumnDef<GroupMembersTableData>[]>(
    () => [
      {
        accessorKey: 'name',
        header: 'Name',
        grow: 1,
      },
      {
        accessorKey: 'userId',
        header: 'User ID',
        Cell: ({cell}) => <Id value={cell.getValue<string>()} abbreviated />,
        grow: 1,
      },
      {
        accessorKey: 'affiliation',
        header: 'Affiliation',
        grow: 1,
      },
      {
        accessorKey: 'role',
        header: 'Role',
        Cell: ({cell, row}) => {
          const role = cell.getValue<UserGroupMemberRole>()
          const userId = row.original.userId
          if (role == 'owner') {
            return 'Owner'
          }
          if (!editable) {
            return roleOptions[role]?.label
          }
          return (
            <Select
              value={role}
              onChange={(e) =>
                handleGroupMemberRoleChange(
                  userId,
                  e.target.value as UserGroupMemberRole,
                )
              }
              size='small'
              variant='outlined'
            >
              {Object.values(roleOptions)
                .filter((o) => !o.disabled)
                .map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
            </Select>
          )
        },
      },
    ],
    [editable, handleGroupMemberRoleChange],
  )

  return (
    <>
      <PlainDataTable
        columns={columns}
        data={membersTableData}
        toolbarSelectActions={editable ? toolbarSelectActions : undefined}
      />
    </>
  )
}
