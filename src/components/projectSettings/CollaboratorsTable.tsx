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
import {useMemo} from 'react'

import {GraphUserResponse, RestUserGroup} from '../../models/groupTypes'
import {Option} from '../../models/misc'
import {uploadMemberRoleOptions} from '../../models/uploadTypes'
import SearchField from '../misc/SearchField'
import {ClearIcon, DeleteIcon, GroupIcon, PersonIcon} from '../misc/icons'
import {PageActions} from '../page/PageActions'
import {getDefaultMRTOptions} from '../table/tableOptions'

export interface CollaboratorRow<TCollaboratorRole extends string = string> {
  id: string
  type: 'user' | 'group'
  name: string
  affiliation?: string | null
  role: TCollaboratorRole
  user?: GraphUserResponse
  group?: RestUserGroup
}

export type CollaboratorsTableProps<TCollaboratorRole extends string = string> =
  {
    users: {role: TCollaboratorRole; info: GraphUserResponse}[]
    groups: {role: TCollaboratorRole; info: RestUserGroup}[]
    compact?: boolean
    readOnly?: boolean
    onUsersChanged: (
      updatedUsers: {role: TCollaboratorRole; info: GraphUserResponse}[],
    ) => void
    onGroupsChanged: (
      updatedGroups: {role: TCollaboratorRole; info: RestUserGroup}[],
    ) => void
    roleOptions?: ReadonlyArray<Option<string>>
  }

export default function CollaboratorsTable<
  TCollaboratorRole extends string = string,
>({
  users,
  groups,
  compact = false,
  readOnly = false,
  onUsersChanged,
  onGroupsChanged,
  roleOptions = Object.values(uploadMemberRoleOptions),
}: CollaboratorsTableProps<TCollaboratorRole>) {
  const theme = useTheme()
  const isBelowLg = useMediaQuery(theme.breakpoints.down('lg'))
  const data: CollaboratorRow<TCollaboratorRole>[] = useMemo(() => {
    const userRows: CollaboratorRow<TCollaboratorRole>[] = users.map((u) => ({
      id: u.info.user_id ?? crypto.randomUUID(),
      type: 'user',
      name: u.info.name ?? '(Unnamed User)',
      affiliation: u.info.affiliation ?? '',
      role: u.role,
      user: u.info,
    }))
    const groupRows: CollaboratorRow<TCollaboratorRole>[] = groups.map((g) => ({
      id: g.info.group_id ?? crypto.randomUUID(),
      type: 'group',
      name: g.info.group_name ?? '(Unnamed Group)',
      affiliation: null,
      role: g.role,
      group: g.info,
    }))
    return [...userRows, ...groupRows]
  }, [users, groups])

  const handleRemoveUser = (id?: string) => {
    onUsersChanged(users.filter((user) => user.info.user_id !== id))
  }

  const handleRemoveGroup = (id?: string) => {
    onGroupsChanged(groups.filter((group) => group.info.group_id !== id))
  }

  const handleUserRoleChange = (userId: string, newRole: TCollaboratorRole) => {
    onUsersChanged(
      users.map((user) =>
        user.info.user_id === userId ? {...user, role: newRole} : user,
      ),
    )
  }

  const handleGroupRoleChange = (
    groupId: string,
    newRole: TCollaboratorRole,
  ) => {
    onGroupsChanged(
      groups.map((group) =>
        group.info.group_id === groupId ? {...group, role: newRole} : group,
      ),
    )
  }

  const columnHelper =
    createMRTColumnHelper<CollaboratorRow<TCollaboratorRole>>()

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
        filterSelectOptions: [...roleOptions],
        muiTableHeadCellProps: {
          align: 'center',
        },
        muiTableBodyCellProps: {
          align: 'center',
        },
        Cell: ({row, cell}) => {
          const {type} = row.original
          const value = cell.getValue<TCollaboratorRole>()
          if (readOnly || value === 'owner') {
            return roleOptions.find((option) => option.value === value)?.label
          }
          const handleChange = (newRole: TCollaboratorRole) => {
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
              onChange={(e) =>
                handleChange(e.target.value as TCollaboratorRole)
              }
              size='small'
              variant='outlined'
              sx={{minWidth: 120}}
            >
              {roleOptions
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
        Cell: ({row}: {row: MRT_Row<CollaboratorRow<TCollaboratorRole>>}) => {
          const {type} = row.original
          const id = row.original.id
          const handleDelete = () => {
            if (row.original.role === 'owner') return
            if (type === 'user') {
              handleRemoveUser(row.original.user?.user_id ?? id)
            } else {
              handleRemoveGroup(row.original.group?.group_id ?? id)
            }
          }
          return (
            <IconButton
              onClick={handleDelete}
              aria-label={`Remove ${type} ${row.original.name}`}
              disabled={row.original.role === 'owner'}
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
      roleOptions,
      readOnly,
    ],
  )

  const defaultMRTOptions =
    getDefaultMRTOptions<CollaboratorRow<TCollaboratorRole>>()

  const visibleColumns = useMemo(
    () =>
      compact
        ? columns.filter((column) => {
            const definition = column as {
              id?: string
              accessorKey?: string
            }
            return (
              (!readOnly && definition.id === 'actions') ||
              definition.accessorKey === 'name' ||
              definition.accessorKey === 'role'
            )
          })
        : readOnly
          ? columns.filter(
              (column) => (column as {id?: string}).id !== 'actions',
            )
          : columns,
    [columns, compact, readOnly],
  )

  const initialState = useMemo<
    Partial<MRT_TableState<CollaboratorRow<TCollaboratorRole>>>
  >(
    () => ({
      density: 'compact',
      pagination: {pageIndex: 0, pageSize: 25},
    }),
    [],
  )

  const table = useMaterialReactTable<CollaboratorRow<TCollaboratorRole>>({
    ...defaultMRTOptions,
    columns: visibleColumns,
    data,
    initialState,
    enableEditing: false,
    enableTopToolbar: !compact,
    enableBottomToolbar: false,
    enablePagination: false,
    muiTableBodyCellProps: compact ? {sx: {borderBottom: 'none'}} : undefined,
    enableColumnOrdering: false,
    enableStickyHeader: true,
    enableStickyFooter: false,
    muiTableContainerProps: {
      sx: {
        maxHeight: compact ? 200 : 500,
        overflowY: 'auto',
      },
    },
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
