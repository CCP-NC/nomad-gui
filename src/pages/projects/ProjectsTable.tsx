import {
  Checkbox,
  Divider,
  FormControlLabel,
  ListItemIcon,
  ListItemText,
  MenuItem,
  Stack,
} from '@mui/material'
import {Link, useNavigate} from '@tanstack/react-router'
import React, {useCallback, useMemo, useState} from 'react'

import ProcessStatus from '../../components/misc/ProcessStatus'
import UploadStatus from '../../components/misc/UploadStatus'
import {CopyIcon, EditIcon} from '../../components/misc/icons'
import {PinnedProjectProps} from '../../components/projects/PinnedProject'
import {useSearchState} from '../../components/routing/useSearch'
import {ColumnDef, Pagination} from '../../components/table/ControlledDataTable'
import RoutingTable from '../../components/table/RoutingTable'
import CopyToClipboardAction from '../../components/values/actions/CopyToClipboardAction'
import Value from '../../components/values/containers/Value'
import Datetime from '../../components/values/primitives/Datetime'
import Id from '../../components/values/primitives/Id'
import Text from '../../components/values/primitives/Text'
import useAuth from '../../hooks/useAuth'
import {useUserGroups} from '../../hooks/useUserGroups'
import {UploadResponse as ProjectResponse} from '../../models/graphResponseModels'
import {ProjectsSearch} from '../../routes/projects'
import PlaceholderAction from '../../utils/PlaceholderAction'
import {getPermissions} from '../../utils/permissions'
import DeleteMultipleProjectsDialog from './DeleteMultipleProjectsDialog'
import DeleteProjectAction from './DeleteProjectAction'
import {ProjectPinAction} from './ProjectPinAction'
import ProjectsTableToolbarSelectActions from './ProjectsTableSelectToolbarActions'
import ProjectsTableToolbarActions from './ProjectsTableToolbarActions'

export type ProjectsResponse = {
  data: ProjectResponse[]
  pagination: Pagination
}

type ProjectsTableProps = {
  data: ProjectsResponse
  projectNameSearch: string
  onProjectNameSearchChange: (value: string) => void
  pinnedProjectIds: string[]
  togglePinnedProject: (project: PinnedProjectProps) => void
}

export default React.memo(function ProjectsTable({
  data,
  projectNameSearch,
  onProjectNameSearchChange,
  pinnedProjectIds,
  togglePinnedProject,
}: ProjectsTableProps) {
  const navigate = useNavigate()
  const {user} = useAuth()
  const {userGroups} = useUserGroups()
  const [search, setSearch] = useSearchState<ProjectsSearch>()
  const [rowsToDelete, setRowsToDelete] = useState<ProjectResponse[]>([])
  const [resetRowSelection, setResetRowSelection] = useState<() => void>(
    () => () => {},
  )

  const handleOwnedChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setSearch((prev) => ({
        ...prev,
        owned: event.target.checked || undefined,
      }))
    },
    [setSearch],
  )

  const columns = useMemo<ColumnDef<ProjectResponse>[]>(
    () => [
      {
        accessorKey: 'upload_name',
        header: 'Name',
        grow: true,
        Cell: ({cell}) => <Text value={cell.getValue<string>()} fullWidth />,
      },
      {
        accessorKey: 'upload_id',
        header: 'ID',
        enableGlobalFilter: false,
        enableSorting: false,
        size: 150,
        Cell: ({cell}) => (
          <Value value={cell.getValue<string>()} fullWidth>
            <Id abbreviated />
            <CopyToClipboardAction />
          </Value>
        ),
      },
      {
        accessorKey: 'upload_create_time',
        header: 'Create Time',
        enableGlobalFilter: false,
        enableSorting: true,
        size: 190,
        Cell: ({cell}) => (
          <Datetime value={cell.getValue<string>()} variant='datetime' />
        ),
      },
      {
        accessorKey: 'published',
        header: 'Access',
        enableGlobalFilter: false,
        enableSorting: false,
        size: 100,
        center: true,
        Cell: ({row}: {row: {original: ProjectResponse}}) => {
          const permissions = getPermissions(user, userGroups, row.original)
          return (
            <UploadStatus
              published={row.original.published}
              with_embargo={row.original.with_embargo}
              variant='icon'
              {...permissions}
            />
          )
        },
      },
      {
        accessorKey: 'process_status',
        header: 'Status',
        enableGlobalFilter: false,
        size: 150,
        center: true,
        Cell: ({row}) => <ProcessStatus entity={row.original} variant='icon' />,
      },
    ],
    [user, userGroups],
  )

  const rowActions = useCallback(
    (row: ProjectResponse) => {
      const isPinned = pinnedProjectIds.includes(row.upload_id as string)
      return (
        <ProjectPinAction
          pinned={isPinned}
          onPin={() =>
            togglePinnedProject({
              id: row.upload_id as string,
              title: (row.upload_name as string) || (row.upload_id as string),
              path: `/projects/${row.upload_id}`,
            })
          }
        />
      )
    },
    [pinnedProjectIds, togglePinnedProject],
  )

  const rowContextMenuItems = useCallback(
    (row: ProjectResponse) => [
      <MenuItem key='open' component={Link} to={row.upload_id}>
        <ListItemIcon />
        <ListItemText>Open</ListItemText>
      </MenuItem>,
      <Divider key='divider' />,
      <PlaceholderAction
        component={MenuItem}
        description={
          <div>
            This will open a dialog and allow to rename a project. It will also
            check if the project can be safely renamed without breaking any
            references.
          </div>
        }
        key='edit'
      >
        <ListItemIcon>
          <EditIcon fontSize='small' />
        </ListItemIcon>
        <ListItemText>Rename</ListItemText>
      </PlaceholderAction>,
      <PlaceholderAction
        component={MenuItem}
        description={
          <div>
            This will open a dialog and allow to copy the project under a new
            title.
          </div>
        }
        key='edit'
      >
        <ListItemIcon>
          <CopyIcon fontSize='small' />
        </ListItemIcon>
        <ListItemText>Copy</ListItemText>
      </PlaceholderAction>,
      <DeleteProjectAction project={row} key='delete' />,
    ],
    [],
  )

  return (
    <>
      <DeleteMultipleProjectsDialog
        open={rowsToDelete.length > 0}
        setRowsToDelete={setRowsToDelete}
        onDeleted={() => {
          resetRowSelection()
        }}
        rowsToDelete={rowsToDelete}
      />
      <RoutingTable
        paginationType='page'
        entityLabel='project'
        getRowId={({upload_id: projectId}) => projectId as string}
        onRowClick={({upload_id: projectId}) => {
          if (typeof projectId === 'string') {
            navigate({to: projectId})
          }
        }}
        columns={columns}
        data={data.data as ProjectResponse[]}
        pagination={data.pagination as Pagination}
        initialState={{showGlobalFilter: true}}
        globalSearch={{
          value: projectNameSearch,
          onChange: onProjectNameSearchChange,
          manual: true,
          position: 'left',
          textFieldProps: {
            placeholder: 'Search project name',
            fullWidth: true,
            sx: {
              maxWidth: 'none',
              minWidth: 0,
              width: '100%',
            },
          },
        }}
        rowActions={rowActions}
        rowContextMenuItems={rowContextMenuItems}
        toolbarActions={(table) => {
          return <ProjectsTableToolbarActions table={table} />
        }}
        stackedToolbarContent={false}
        toolbarCustomActions={() => {
          return (
            <Stack direction='row' sx={{alignItems: 'center'}}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={Boolean(search.owned)}
                    onChange={handleOwnedChange}
                  />
                }
                label='Owned'
                sx={{ml: 1}}
              />
            </Stack>
          )
        }}
        toolbarSelectActions={(table) => {
          return (
            <ProjectsTableToolbarSelectActions
              table={table}
              setRowsToDelete={setRowsToDelete}
              setResetRowSelection={setResetRowSelection}
            />
          )
        }}
      />
    </>
  )
})
