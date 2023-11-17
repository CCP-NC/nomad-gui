import DeleteIcon from '@mui/icons-material/Delete'
import EditIcon from '@mui/icons-material/Edit'
import {
  Divider,
  IconButton,
  ListItemIcon,
  ListItemText,
  MenuItem,
} from '@mui/material'
import {useCallback, useMemo} from 'react'

import ProcessStatus, {
  type ProcessStatusType,
} from '../../components/ProcessStatus'
import Link from '../../components/routing/Link'
import useRoute from '../../components/routing/useRoute'
import useRouteData from '../../components/routing/useRouteData'
import NomadTable, {ColumnDef} from '../../components/table/NomadTable'
import CopyToClipboard from '../../components/values/CopyToClipboard/CopyToClipboard'
import DateTimeValue from '../../components/values/DateTimeValue/DateTimeValue'
import IdValue from '../../components/values/IdValue/IdValue'
import Value from '../../components/values/Value/Value'
import {EntryResponse, UploadResponse} from '../../models/responseModels'

export default function EntriesTable() {
  const {navigate, url} = useRoute()
  const data = useRouteData<unknown, EntryResponse>()

  const tableData = useMemo<EntryResponse[]>(
    () =>
      Object.entries(data)
        .filter(([key]) => key !== 'm_response')
        .map(([, value]) => value) as EntryResponse[],
    [data],
  )

  const columns = useMemo<ColumnDef<UploadResponse>[]>(
    () => [
      {
        accessorKey: 'mainfile_path',
        header: 'Mainfile',
        grow: true,
        Cell: ({cell}) => (
          <Value value={cell.getValue<ProcessStatusType>()} fullWidth />
        ),
      },
      {
        accessorKey: 'entry_type',
        header: 'Type',
        size: 150,
        Cell: ({cell}) => (
          <Value value={cell.getValue<ProcessStatusType>()} fullWidth />
        ),
      },
      {
        accessorKey: 'entry_id',
        header: 'ID',
        enableSorting: false,
        size: 150,
        Cell: ({cell}) => (
          <Value value={cell.getValue<ProcessStatusType>()} fullWidth>
            <IdValue />
            <CopyToClipboard sx={{color: 'inherit'}} />
          </Value>
        ),
      },
      {
        accessorKey: 'entry_create_time',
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
    (row: EntryResponse) => [
      <MenuItem key='open' component={Link} to={url({path: row.entry_id})}>
        <ListItemIcon />
        <ListItemText>Open</ListItemText>
      </MenuItem>,
      <Divider key='devider-1' />,
      <MenuItem key='edit' onClick={() => confirm('Edit')}>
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
    ],
    [url],
  )

  const toolbarSelectActions = useCallback(() => {
    return (
      <>
        <IconButton onClick={() => confirm('Delete')} color='inherit'>
          <DeleteIcon />
        </IconButton>
      </>
    )
  }, [])

  return (
    <NomadTable
      paginationType='page'
      onRowClick={(data) => {
        if (typeof data.entry_id === 'string') navigate({path: data.entry_id})
      }}
      columns={columns}
      data={tableData}
      rowContextMenuItems={rowContextMenuItems}
      toolbarSelectActions={toolbarSelectActions}
    />
  )
}
