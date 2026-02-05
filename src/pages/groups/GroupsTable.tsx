import {useNavigate} from '@tanstack/react-router'
import {useMemo} from 'react'

import {ColumnDef, Pagination} from '../../components/table/ControlledDataTable'
import RoutingTable from '../../components/table/RoutingTable'
import Id from '../../components/values/primitives/Id'
import Text from '../../components/values/primitives/Text'
import useAuth from '../../hooks/useAuth'
import {UserGroupResponse} from '../../models/graphResponseModels'
import {
  GraphUserGroupResponse,
  userGroupMemberRoleOptions,
} from '../../models/groupTypes'

export type GroupsTableData = {
  data: UserGroupResponse[]
  pagination: Pagination
}

function getUserRole(
  graphGroup: GraphUserGroupResponse,
  userId: string | null | undefined,
) {
  return graphGroup.members_info?.find((m) => m.user_id == userId)?.role
}

export default function GroupsTable({data}: {data: GroupsTableData}) {
  const navigate = useNavigate()
  const {user} = useAuth()

  const columns = useMemo<ColumnDef<GraphUserGroupResponse>[]>(
    () => [
      {
        accessorKey: 'group_name',
        header: 'Name',
        Cell: ({cell}) => <Text value={cell.getValue<string>()} fullWidth />,
        enableSorting: true,
        grow: true,
      },
      {
        accessorKey: 'owner.name',
        header: 'Owner',
        Cell: ({cell}) => <Text value={cell.getValue<string>()} />,
        enableSorting: false,
        grow: true,
      },
      {
        header: 'Role',
        accessorFn: (data) => {
          const role = getUserRole(data, user?.profile.sub)
          return role ? userGroupMemberRoleOptions[role].label : '—'
        },
        Cell: ({cell}) => <Text value={cell.getValue<string>()} />,
        enableSorting: false,
        grow: true,
      },
      {
        id: 'members',
        accessorFn: (data) => data?.members_info?.length || '0',
        header: 'Members',
        Cell: ({cell}) => <Text value={cell.getValue<string>()} />,
        enableSorting: false,
        center: true,
        grow: true,
      },
      {
        accessorKey: 'group_id',
        header: 'ID',
        Cell: ({cell}) => <Id value={cell.getValue<string>()} abbreviated />,
        enableSorting: true,
        grow: true,
      },
    ],
    [user?.profile.sub],
  )

  return (
    <RoutingTable
      paginationType='page'
      entityLabel='group'
      getRowId={(data) => data.group_id as string}
      onRowClick={(data) => {
        navigate({to: data.group_id})
      }}
      columns={columns}
      initialState={{showGlobalFilter: true}}
      data={data.data}
      pagination={data.pagination}
    />
  )
}
