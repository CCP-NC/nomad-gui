import DeleteIcon from '@mui/icons-material/Delete'
import EditIcon from '@mui/icons-material/Edit'
import {Divider, ListItemIcon, ListItemText, MenuItem} from '@mui/material'
import {useCallback, useMemo} from 'react'

import ProcessStatus, {
  type ProcessStatusType,
} from '../../components/ProcessStatus'
import Visibility from '../../components/Visibility'
import Link from '../../components/routing/Link'
import useRoute from '../../components/routing/useRoute'
import useRouteData from '../../components/routing/useRouteData'
import NomadTable, {ColumnDef} from '../../components/table/NomadTable'
import CopyToClipboard from '../../components/values/CopyToClipboard/CopyToClipboard'
import DateTimeValue from '../../components/values/DateTimeValue/DateTimeValue'
import IdValue from '../../components/values/IdValue/IdValue'
import Value from '../../components/values/Value/Value'
import {UploadResponse} from '../../models/responseModels'
import UploadsTableToolbarSelectActions from './UploadsTableSelectToolbarActions'
import UploadsTableToolbarActions from './UploadsTableToolbarActions'
import uploadsRoute from './uploadsRoute'

export default function UploadsTable() {
  const {navigate, url} = useRoute()
  const data = useRouteData(uploadsRoute)

  const tableData = useMemo(
    () =>
      Object.keys(data)
        .filter((key) => key !== 'm_response')
        .map((key) => data[key] as UploadResponse),
    [data],
  )

  const columns = useMemo<ColumnDef<UploadResponse>[]>(
    () => [
      {
        accessorKey: 'upload_name',
        header: 'Name',
        grow: true,
        Cell: ({cell}) => (
          <Value value={cell.getValue<ProcessStatusType>()} fullWidth />
        ),
      },
      {
        accessorKey: 'upload_id',
        header: 'ID',
        enableSorting: false,
        size: 150,
        Cell: ({cell}) => (
          <Value value={cell.getValue<ProcessStatusType>()} fullWidth>
            <IdValue />
            <CopyToClipboard />
          </Value>
        ),
      },
      {
        accessorKey: 'upload_create_time',
        header: 'Create Time',
        enableSorting: true,
        size: 200,
        Cell: ({cell}) => (
          <Value value={cell.getValue<string>()}>
            <DateTimeValue variant='datetime' />
          </Value>
        ),
      },

      {
        accessorKey: 'published',
        header: 'Visibility',
        enableSorting: false,
        size: 100,
        center: true,
        Cell: ({row}) => (
          <Visibility
            status={
              row.original.published || row.original.with_embargo
                ? 'everyone'
                : 'only you'
            }
          />
        ),
      },
      {
        accessorKey: 'process_status',
        header: 'Status',
        size: 120,
        center: true,
        Cell: ({cell}) => (
          <ProcessStatus status={cell.getValue<ProcessStatusType>()} />
        ),
      },
    ],
    [],
  )

  const rowContextMenuItems = useCallback(
    (row: UploadResponse) => [
      <MenuItem key='open' component={Link} to={url({path: row.upload_id})}>
        <ListItemIcon />
        <ListItemText>Open</ListItemText>
      </MenuItem>,
      <Divider key='devider-1' />,
      <MenuItem key='edit' onClick={() => confirm(`${row.upload_id} Edit`)}>
        <ListItemIcon>
          <EditIcon fontSize='small' />
        </ListItemIcon>
        <ListItemText>Rename</ListItemText>
      </MenuItem>,
      <MenuItem key='delete' onClick={() => confirm('Delete')}>
        <ListItemIcon>
          <DeleteIcon fontSize='small' />
        </ListItemIcon>
        <ListItemText>Delete</ListItemText>
      </MenuItem>,
      <Divider key='divider-2' />,
      <MenuItem key='share' onClick={() => confirm('Share')}>
        <ListItemIcon></ListItemIcon>
        <ListItemText>Share</ListItemText>
      </MenuItem>,
      <MenuItem key='archive' onClick={() => confirm('Archive')}>
        <ListItemIcon></ListItemIcon>
        <ListItemText>Archive</ListItemText>
      </MenuItem>,
      <MenuItem key='publish' onClick={() => confirm('Publish')}>
        <ListItemIcon></ListItemIcon>
        <ListItemText>Publish</ListItemText>
      </MenuItem>,
      <MenuItem key='transfer' onClick={() => confirm('Transfer')}>
        <ListItemIcon></ListItemIcon>
        <ListItemText>Transfer</ListItemText>
      </MenuItem>,
    ],
    [url],
  )

  return (
    <NomadTable
      paginationType='page'
      entityLabel='project'
      getRowId={(data) => data.upload_id as string}
      onRowClick={(data) => {
        if (typeof data.upload_id === 'string') navigate({path: data.upload_id})
      }}
      columns={columns}
      data={tableData}
      rowContextMenuItems={rowContextMenuItems}
      toolbarActions={(table) => {
        return <UploadsTableToolbarActions table={table} />
      }}
      toolbarSelectActions={(table) => {
        return <UploadsTableToolbarSelectActions table={table} />
      }}
    />
  )
}
