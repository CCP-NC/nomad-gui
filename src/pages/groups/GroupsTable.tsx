import {Checkbox, FormControlLabel, FormGroup} from '@mui/material'
import {useNavigate} from '@tanstack/react-router'
import {useCallback, useMemo, useState} from 'react'

import SearchField from '../../components/misc/SearchField'
import {PageActions} from '../../components/page/PageActions'
import {useSearchState} from '../../components/routing/useSearch'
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
  const navigate = useNavigate()
  const {user} = useAuth()
  const [search, setSearch] = useSearchState<GroupsSearch>()
  const defaultUserId = user?.profile.sub ?? ''
  const userId = search.user_id ?? defaultUserId
  const [searchValue, setSearchValue] = useState('')

  const handleOnlyMyGroupsChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setSearch((prev) => ({
        ...prev,
        user_id: event.target.checked ? undefined : '',
      }))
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

  const onlyMyGroupsCheckbox = (
    <FormGroup row>
      <FormControlLabel
        control={
          <Checkbox
            disabled={!user}
            checked={!!user && userId === defaultUserId}
            onChange={handleOnlyMyGroupsChange}
          />
        }
        label='Only my groups'
      />
    </FormGroup>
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
      data={filteredData}
      pagination={data.pagination}
      toolbarCustomActions={() => (
        <PageActions
          disableMargin
          xs={{
            fullWidth: (
              <SearchField
                placeholder='Search groups'
                value={searchValue}
                onChange={(event) => setSearchValue(event.target.value)}
                onClear={() => setSearchValue('')}
              />
            ),
            left: onlyMyGroupsCheckbox,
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
                {onlyMyGroupsCheckbox}
              </>
            ),
          }}
        />
      )}
    />
  )
}
