import {IconButton, Tooltip} from '@mui/material'
import {MRT_TableInstance} from 'material-react-table'
import {useMemo} from 'react'

import {RemoveIcon} from '../../components/misc/icons'
import {ColumnDef} from '../../components/table/ControlledDataTable'
import PlainDataTable from '../../components/table/PlainDataTable'
import Id from '../../components/values/primitives/Id'
import {GroupResponse, Members} from '../../models/graphResponseModels'
import {GroupMembersTableData, GroupMemberRole as Role} from './groupTypes'

function groupDataToMembersTableData(
  groupData: GroupResponse,
): GroupMembersTableData[] {
  return (
    groupData.members?.map((member) => ({
      userId: member.user_id,
      name: member.name,
      affiliation: member.affiliation ?? '',
      role:
        member.user_id === groupData.owner?.user_id ? Role.Owner : Role.Member,
    })) ?? []
  )
}

interface GroupMembersTableProps {
  groupData: GroupResponse
  editable?: boolean
  setMembersData: (newMembers: Members) => void
}

export function GroupMembersTable({
  groupData,
  setMembersData,
  editable = false,
}: GroupMembersTableProps) {
  const membersTableData = useMemo(
    () => groupDataToMembersTableData(groupData),
    [groupData],
  )

  function toolbarSelectActions(
    table: MRT_TableInstance<GroupMembersTableData>,
  ) {
    const handleRemoveMembers = () => {
      const userIdsToRemove = table
        .getSelectedRowModel()
        .rows.filter((row) => row.getValue('role') !== Role.Owner)
        .map((row) => row.getValue('userId'))
      const newMembers = groupData.members?.filter(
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
      },
    ],
    [],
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
