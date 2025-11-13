import {Divider, ListItemIcon, ListItemText, MenuItem} from '@mui/material'
import {useCallback, useEffect, useMemo} from 'react'
import React from 'react'

import ProcessStatus from '../../components/misc/ProcessStatus'
import Visibility from '../../components/misc/Visibility'
import {CopyIcon, EditIcon} from '../../components/misc/icons'
import useSelect from '../../components/navigation/useSelect'
import Link from '../../components/routing/Link'
import useRoute from '../../components/routing/useRoute'
import useRouteData from '../../components/routing/useRouteData'
import {ColumnDef} from '../../components/table/ControlledDataTable'
import RoutingTable from '../../components/table/RoutingTable'
import CopyToClipboard from '../../components/values/actions/CopyToClipboard'
import Value from '../../components/values/containers/Value'
import Datetime from '../../components/values/primitives/Datetime'
import Id from '../../components/values/primitives/Id'
import Text from '../../components/values/primitives/Text'
import {UploadResponse as ProjectResponse} from '../../models/graphResponseModels'
import PlaceholderAction from '../../utils/PlaceholderAction'
import DeleteProjectAction from './DeleteProjectAction'
import ProjectsTableToolbarSelectActions from './ProjectsTableSelectToolbarActions'
import ProjectsTableToolbarActions from './ProjectsTableToolbarActions'
import projectsRoute from './projectsRoute'

const useProject = () => {
  const data = useRouteData(projectsRoute)
  const {reload} = useRoute()
  const projectData = useMemo(() => {
    return Object.keys(data)
      .filter((key) => key !== 'm_response')
      .map((key) => data[key] as ProjectResponse)
  }, [data])

  useEffect(() => {
    const hasPendingUpload = projectData.some(
      (upload) => upload.process_status === 'pending',
    )

    if (hasPendingUpload) {
      const intervalId = setInterval(() => {
        reload()
      }, 10000)

      return () => clearInterval(intervalId)
    }
  }, [projectData, reload])

  return projectData
}

export default React.memo(function ProjectsTable() {
  const {navigate, url} = useRoute()

  const data = useProject()
  const {isPage} = useSelect()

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
        enableSorting: false,
        size: 150,
        Cell: ({cell}) => (
          <Value value={cell.getValue<string>()} fullWidth>
            <Id abbreviated />
            <CopyToClipboard />
          </Value>
        ),
      },
      {
        accessorKey: 'upload_create_time',
        header: 'Create Time',
        enableSorting: true,
        size: 190,
        Cell: ({cell}) => (
          <Datetime value={cell.getValue<string>()} variant='datetime' />
        ),
      },

      {
        accessorKey: 'published',
        header: 'Visibility',
        enableSorting: false,
        size: 100,
        center: true,
        Cell: ({row}) => <Visibility project={row.original} variant='icon' />,
      },
      {
        accessorKey: 'process_status',
        header: 'Status',
        size: 150,
        center: true,
        Cell: ({row}) => <ProcessStatus entity={row.original} variant='icon' />,
      },
    ],
    [],
  )

  const rowContextMenuItems = useCallback(
    (row: ProjectResponse) => [
      <MenuItem key='open' component={Link} to={url({path: row.upload_id})}>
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
    [url],
  )

  return (
    <RoutingTable
      paginationType='page'
      entityLabel='project'
      getRowId={({upload_id: projectId}) => projectId as string}
      onRowClick={({upload_id: projectId}) => {
        if (typeof projectId === 'string') {
          if (isPage) {
            navigate({path: projectId})
          } else {
            navigate({path: `${projectId}/files`})
          }
        }
      }}
      columns={columns}
      data={data}
      rowContextMenuItems={isPage ? rowContextMenuItems : undefined}
      toolbarActions={(table) => {
        return <ProjectsTableToolbarActions table={table} />
      }}
      toolbarSelectActions={
        isPage
          ? (table) => {
              return <ProjectsTableToolbarSelectActions table={table} />
            }
          : undefined
      }
    />
  )
})
