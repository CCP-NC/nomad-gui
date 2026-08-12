import {
  Box,
  IconButton,
  MenuItem,
  Select,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import {
  MRT_Row,
  MRT_TableState,
  MaterialReactTable,
  createMRTColumnHelper,
  useMaterialReactTable,
} from 'material-react-table'
import {useCallback, useMemo} from 'react'

import {GraphUserResponse, RestUserGroup} from '../../models/groupTypes'
import {
  UploadMemberRole,
  uploadMemberRoleOptions,
} from '../../models/uploadTypes'
import SearchField from '../misc/SearchField'
import {ClearIcon, DeleteIcon, GroupIcon, PersonIcon} from '../misc/icons'
import {PageActions} from '../page/PageActions'
import {getDefaultMRTOptions} from '../table/tableOptions'

export interface CollaboratorRow {
  id: string
  type: 'user' | 'group'
  name: string
  affiliation?: string | null
  role: UploadMemberRole
  user?: GraphUserResponse
  group?: RestUserGroup
}

export type CollaboratorsTableProps = {
  users: {role: UploadMemberRole; info: GraphUserResponse}[]
  groups: {role: UploadMemberRole; info: RestUserGroup}[]
  compact?: boolean
  onUsersChanged: (
    updatedUsers: {role: UploadMemberRole; info: GraphUserResponse}[],
  ) => void
  onGroupsChanged: (
    updatedGroups: {role: UploadMemberRole; info: RestUserGroup}[],
  ) => void
}

export default function CollaboratorsTable({
  users,
  groups,
  compact = false,
  onUsersChanged,
  onGroupsChanged,
}: CollaboratorsTableProps) {
  const theme = useTheme()
  const isBelowLg = useMediaQuery(theme.breakpoints.down('lg'))
  const data: CollaboratorRow[] = useMemo(() => {
    const userRows: CollaboratorRow[] = users.map((u) => ({
      id: u.info.user_id ?? crypto.randomUUID(),
      type: 'user',
      name: u.info.name ?? '(Unnamed User)',
      affiliation: u.info.affiliation ?? '',
      role: u.role,
      user: u.info,
    }))
    const groupRows: CollaboratorRow[] = groups.map((g) => ({
      id: g.info.group_id ?? crypto.randomUUID(),
      type: 'group',
      name: g.info.group_name ?? '(Unnamed Group)',
      affiliation: null,
      role: g.role,
      group: g.info,
    }))
    return [...userRows, ...groupRows]
  }, [users, groups])

  const handleRemoveUser = useCallback(
    (id?: string) => {
      onUsersChanged(users.filter((user) => user.info.user_id !== id))
    },
    [users, onUsersChanged],
  )

  const handleRemoveGroup = useCallback(
    (id?: string) => {
      onGroupsChanged(groups.filter((group) => group.info.group_id !== id))
    },
    [groups, onGroupsChanged],
  )

  const handleUserRoleChange = useCallback(
    (userId: string, newRole: UploadMemberRole) => {
      onUsersChanged(
        users.map((user) =>
          user.info.user_id === userId ? {...user, role: newRole} : user,
        ),
      )
    },
    [users, onUsersChanged],
  )

  const handleGroupRoleChange = useCallback(
    (groupId: string, newRole: UploadMemberRole) => {
      onGroupsChanged(
        groups.map((group) =>
          group.info.group_id === groupId ? {...group, role: newRole} : group,
        ),
      )
    },
    [groups, onGroupsChanged],
  )

  const columnHelper = createMRTColumnHelper<CollaboratorRow>()

  const columns = useMemo(
    () => [
      columnHelper.accessor('name', {
        header: 'Name',
        size: 250,
        Cell: ({row, cell}) => {
          const type = row.original.type
          const iconSx = {mr: 1}
          return (
            <Box display='flex' alignItems='center'>
              {type === 'user' ? (
                <PersonIcon sx={iconSx} fontSize='small' />
              ) : (
                <GroupIcon sx={iconSx} fontSize='small' />
              )}
              {cell.getValue<string>()}
            </Box>
          )
        },
      }),
      columnHelper.accessor('type', {
        header: 'Type',
        size: 120,
        enableColumnFilter: true,
        enableSorting: true,
        Cell: ({cell}) => {
          const value = cell.getValue<'user' | 'group'>()
          return value === 'user' ? 'User' : 'Group'
        },
      }),
      columnHelper.accessor('affiliation', {
        header: 'Affiliation',
        size: 220,
        enableColumnFilter: true,
        enableSorting: true,
        Cell: ({cell, row}) => {
          if (row.original.type === 'group') return null
          return cell.getValue<string | null>() ?? ''
        },
      }),
      columnHelper.accessor('role', {
        header: 'Role',
        size: 160,
        grow: false,
        enableSorting: false,
        filterVariant: 'multi-select',
        filterSelectOptions: Object.values(uploadMemberRoleOptions),
        muiTableHeadCellProps: {
          align: 'center',
        },
        muiTableBodyCellProps: {
          align: 'center',
        },
        Cell: ({row, cell}) => {
          const {type} = row.original
          const value = cell.getValue<UploadMemberRole>()
          const handleChange = (newRole: UploadMemberRole) => {
            if (type === 'user') {
              handleUserRoleChange(
                row.original.user?.user_id ?? row.original.id,
                newRole,
              )
            } else {
              handleGroupRoleChange(
                row.original.group?.group_id ?? row.original.id,
                newRole,
              )
            }
          }
          return (
            <Select
              value={value}
              onChange={(e) => handleChange(e.target.value as UploadMemberRole)}
              size='small'
              variant='outlined'
            >
              {Object.values(uploadMemberRoleOptions)
                .filter((o) => !o.disabled)
                .map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
            </Select>
          )
        },
      }),
      {
        id: 'actions',
        header: '',
        size: 60,
        grow: false,
        enableColumnFilter: false,
        enableSorting: false,
        enableHiding: false,
        Cell: ({row}: {row: MRT_Row<CollaboratorRow>}) => {
          const {type} = row.original
          const id = row.original.id
          const handleDelete = () => {
            if (type === 'user') {
              handleRemoveUser(row.original.user?.user_id ?? id)
            } else {
              handleRemoveGroup(row.original.group?.group_id ?? id)
            }
          }
          return (
            <IconButton
              onClick={handleDelete}
              data-testid={`delete-${type}-${id}`}
            >
              {compact ? <ClearIcon /> : <DeleteIcon />}
            </IconButton>
          )
        },
      },
    ],
    [
      handleGroupRoleChange,
      handleRemoveGroup,
      handleRemoveUser,
      handleUserRoleChange,
      columnHelper,
    ],
  )

  const defaultMRTOptions = getDefaultMRTOptions<CollaboratorRow>()

  const visibleColumns = useMemo(
    () =>
      compact
        ? columns.filter((column) => {
            const definition = column as {
              id?: string
              accessorKey?: string
            }
            return (
              definition.id === 'actions' ||
              definition.accessorKey === 'name' ||
              definition.accessorKey === 'role'
            )
          })
        : columns,
    [columns, compact],
  )

  const initialState = useMemo<Partial<MRT_TableState<CollaboratorRow>>>(
    () => ({
      density: 'compact',
      pagination: {pageIndex: 0, pageSize: 25},
    }),
    [],
  )

  const table = useMaterialReactTable<CollaboratorRow>({
    ...defaultMRTOptions,
    columns: visibleColumns,
    data,
    initialState,
    enableEditing: false,
    enableTopToolbar: !compact,
    enableBottomToolbar: !compact,
    muiTableBodyCellProps: compact ? {sx: {borderBottom: 'none'}} : undefined,
    enableColumnOrdering: false,
    enableStickyHeader: true,
    enableStickyFooter: false,
    muiTableHeadProps: compact ? {sx: {display: 'none'}} : undefined,
    enableColumnActions: false,
    enableFullScreenToggle: false,
    enableRowNumbers: false,
    positionGlobalFilter: 'none',
    renderTopToolbarCustomActions: ({table}) => {
      const globalFilter = (table.getState().globalFilter as string) ?? ''
      const searchField = (
        <SearchField
          placeholder='Search collaborators'
          value={globalFilter}
          onChange={(event) => table.setGlobalFilter(event.target.value)}
          onClear={() => table.setGlobalFilter('')}
          fullWidth={!isBelowLg ? false : undefined}
          sx={!isBelowLg ? {flexGrow: 1, maxWidth: 320} : undefined}
        />
      )
      return <PageActions disableMargin xs={{left: searchField}} />
    },
    localization: {
      noRecordsToDisplay: 'No collaborators have been added.',
    },
  })

  return <MaterialReactTable table={table} />
}
