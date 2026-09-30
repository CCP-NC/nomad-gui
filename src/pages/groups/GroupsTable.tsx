import {Stack} from '@mui/material'
import {MRT_ShowHideColumnsButton} from 'material-react-table'
import {useCallback, useMemo, useState} from 'react'

import SearchField from '../../components/misc/SearchField'
import TableFilterChip from '../../components/misc/TableFilterChip'
import {PageActions} from '../../components/page/PageActions'
import {useSearchState} from '../../components/routing/useSearch'
import {ColumnDef, Pagination} from '../../components/table/ControlledDataTable'
import RoutingTable from '../../components/table/RoutingTable'
import TableText from '../../components/table/TableText'
import Id from '../../components/values/primitives/Id'
import useAuth from '../../hooks/useAuth'
import {UserGroupResponse} from '../../models/graphResponseModels'
import {
  GraphUserGroupResponse,
  userGroupMemberRoleOptions,
} from '../../models/groupTypes'
import {GroupsSearch} from '../../routes/groups'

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
  const {user} = useAuth()
  const [search, setSearch] = useSearchState<GroupsSearch>()
  const onlyMine = search.only_mine ?? true
  const [searchValue, setSearchValue] = useState('')

  const handleOnlyMineChange = useCallback(
    (only_mine: boolean) => {
      setSearch((prev) => ({...prev, only_mine}))
    },
    [setSearch],
  )

  const filteredData = useMemo(() => {
    const query = searchValue.trim().toLowerCase()
    if (!query) return data.data
    return data.data.filter((group) => {
      const graphGroup = group as GraphUserGroupResponse
      const fields = [
        graphGroup.group_name,
        graphGroup.owner?.name,
        graphGroup.group_id,
      ]
      return fields.some(
        (value) =>
          typeof value === 'string' && value.toLowerCase().includes(query),
      )
    })
  }, [data.data, searchValue])

  const columns = useMemo<ColumnDef<GraphUserGroupResponse>[]>(
    () => [
      {
        accessorKey: 'group_name',
        header: 'Name',
        Cell: ({cell}) => <TableText value={cell.getValue<string>()} />,
        enableSorting: true,
        grow: true,
      },
      {
        accessorKey: 'owner.name',
        header: 'Owner',
        Cell: ({cell}) => <TableText value={cell.getValue<string>()} />,
        enableSorting: false,
        grow: true,
      },
      {
        header: 'Role',
        accessorFn: (data) => {
          const role = getUserRole(data, user?.profile.sub)
          return role ? userGroupMemberRoleOptions[role].label : '—'
        },
        Cell: ({cell}) => <TableText value={cell.getValue<string>()} />,
        enableSorting: false,
        grow: true,
      },
      {
        id: 'members',
        accessorFn: (data) => data?.members_info?.length || '0',
        header: 'Members',
        Cell: ({cell}) => <TableText value={cell.getValue<string>()} />,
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

  // The two chips form a mutually exclusive pair: "All" clears the user
  // filter, "My groups" applies it.
  const onlyMineSelected = !!user && onlyMine
  const filterChips = (
    <>
      <TableFilterChip
        label='All'
        onClick={() => handleOnlyMineChange(false)}
        selected={!onlyMineSelected}
      />
      <TableFilterChip
        label='My groups'
        onClick={() => handleOnlyMineChange(true)}
        selected={onlyMineSelected}
      />
    </>
  )

  return (
    <RoutingTable
      paginationType='page'
      entityLabel='group'
      getRowId={(data) => data.group_id as string}
      getRowLink={(data) => ({to: data.group_id})}
      columns={columns}
      data={filteredData}
      pagination={data.pagination}
      enableInternalShowHideColumnsButton={false}
      toolbarCustomActions={(table) => (
        <PageActions
          disableMargin
          xs={{
            fullWidth: (
              <Stack direction='row' gap={1}>
                <SearchField
                  placeholder='Search groups'
                  value={searchValue}
                  onChange={(event) => setSearchValue(event.target.value)}
                  onClear={() => setSearchValue('')}
                />
                <MRT_ShowHideColumnsButton table={table} />
              </Stack>
            ),
            left: filterChips,
          }}
          sm={{
            left: (
              <>
                <SearchField
                  placeholder='Search groups'
                  value={searchValue}
                  onChange={(event) => setSearchValue(event.target.value)}
                  onClear={() => setSearchValue('')}
                  fullWidth={false}
                  sx={{flexGrow: 1, maxWidth: 320}}
                />
                {filterChips}
              </>
            ),
            right: <MRT_ShowHideColumnsButton table={table} />,
          }}
        />
      )}
    />
  )
}
