import {MRT_ShowHideColumnsButton} from 'material-react-table'
import React, {useCallback, useMemo, useState} from 'react'

import ProcessStatus from '../../components/misc/ProcessStatus'
import SearchField from '../../components/misc/SearchField'
import TableFilterChip from '../../components/misc/TableFilterChip'
import UploadStatus from '../../components/misc/UploadStatus'
import {PageActions} from '../../components/page/PageActions'
import {PinnedProjectProps} from '../../components/projects/PinnedProject'
import {useSearchState} from '../../components/routing/useSearch'
import {ColumnDef, Pagination} from '../../components/table/ControlledDataTable'
import RoutingTable from '../../components/table/RoutingTable'
import TableText from '../../components/table/TableText'
import CopyToClipboardAction from '../../components/values/actions/CopyToClipboardAction'
import Value from '../../components/values/containers/Value'
import Datetime from '../../components/values/primitives/Datetime'
import Id from '../../components/values/primitives/Id'
import useAuth from '../../hooks/useAuth'
import {useUserGroups} from '../../hooks/useUserGroups'
import {UploadResponse as ProjectResponse} from '../../models/graphResponseModels'
import {ProjectsSearch} from '../../routes/projects'
import {getPermissions} from '../../utils/permissions'
import DeleteMultipleProjectsDialog from './DeleteMultipleProjectsDialog'
import {ProjectPinAction} from './ProjectPinAction'
import ProjectsTableToolbarSelectActions from './ProjectsTableSelectToolbarActions'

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
  const {user} = useAuth()
  const {userGroups} = useUserGroups()
  const [search, setSearch] = useSearchState<ProjectsSearch>()
  const [rowsToDelete, setRowsToDelete] = useState<ProjectResponse[]>([])
  const [resetRowSelection, setResetRowSelection] = useState<() => void>(
    () => () => {},
  )

  const handleOwnedChange = useCallback(() => {
    setSearch((prev) => ({
      ...prev,
      owned: !prev.owned,
    }))
  }, [setSearch])

  const handleUnpublishedChange = useCallback(() => {
    setSearch((prev) => ({
      ...prev,
      // The chip only ever filters to "unpublished only" (is_published:
      // false) or clears the filter entirely (undefined). It never sets
      // is_published: true, which would mean "published only" and isn't
      // an interaction this chip offers.
      is_published: prev.is_published === false ? undefined : false,
    }))
  }, [setSearch])

  const columns = useMemo<ColumnDef<ProjectResponse>[]>(
    () => [
      {
        accessorKey: 'upload_name',
        header: 'Name',
        grow: true,
        // With grow, size acts as minimum width
        size: 250,
        Cell: ({cell}) => {
          const projectName = cell.getValue<string>()
          return <TableText value={projectName} placeholder='Unnamed Project' />
        },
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
        size: 170,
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
        size: 120,
        center: true,
        Cell: ({row}) => <ProcessStatus entity={row.original} variant='icon' />,
      },
    ],
    [user, userGroups],
  )

  const rowActions = useCallback(
    (row: ProjectResponse) => {
      const isPinned = pinnedProjectIds.includes(row.upload_id as string)
      const projectName = row.upload_name
      return (
        <ProjectPinAction
          pinned={isPinned}
          projectName={projectName}
          onPin={() =>
            togglePinnedProject({
              id: row.upload_id as string,
              title: projectName,
              path: `/projects/${row.upload_id}`,
            })
          }
        />
      )
    },
    [pinnedProjectIds, togglePinnedProject],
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
        getRowLink={({upload_id: projectId}) =>
          typeof projectId === 'string' ? {to: projectId} : undefined
        }
        getRowLinkLabel={(row) =>
          `Open project ${(row.upload_name as string) || 'Unnamed Project'}`
        }
        columns={columns}
        data={data.data as ProjectResponse[]}
        pagination={data.pagination as Pagination}
        rowActions={rowActions}
        stackedToolbarContent={false}
        enableInternalShowHideColumnsButton={false}
        toolbarCustomActions={(table) => {
          const owned = Boolean(search.owned)
          const ownedChip = (
            <TableFilterChip
              label={'Owned'}
              onClick={handleOwnedChange}
              selected={owned}
            />
          )
          const unpublished = search.is_published === false
          const unpublishedChip = (
            <TableFilterChip
              label={'Unpublished'}
              onClick={handleUnpublishedChange}
              selected={unpublished}
            />
          )
          return (
            <PageActions
              disableMargin
              disableWrap
              xs={{
                left: (
                  <>
                    <SearchField
                      placeholder='Search project name'
                      value={projectNameSearch}
                      onChange={(event) =>
                        onProjectNameSearchChange(event.target.value)
                      }
                      onClear={() => onProjectNameSearchChange('')}
                      fullWidth={false}
                      sx={{flexGrow: 1, maxWidth: 320}}
                    />
                    {ownedChip}
                    {unpublishedChip}
                  </>
                ),
                right: (
                  <>
                    <MRT_ShowHideColumnsButton table={table} />
                  </>
                ),
              }}
            />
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
