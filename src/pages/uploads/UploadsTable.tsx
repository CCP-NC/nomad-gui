import DeleteIcon from '@mui/icons-material/Delete'
import EditIcon from '@mui/icons-material/Edit'
import {MenuItem} from '@mui/material'
import {MRT_ColumnDef} from 'material-react-table'
import {memo, useMemo} from 'react'
import ProcessStatus, {
  type ProcessStatusType,
} from '../../components/ProcessStatus'
import PublishedStatus from '../../components/PublishedStatus'
import {PageTitle} from '../../components/page/Page'
import NomadTable from '../../components/table/NomadTable'
import CopyToClipboard from '../../components/values/CopyToClipboard'
import DateTimeValue from '../../components/values/DateTimeValue'
import IdValue from '../../components/values/IdValue'
import ValueControl from '../../components/values/ValueControl'
import {useRoute} from '../../hooks/useRoute'
import {UploadResponse} from '../../models/responseModels'
import UploadsTableFilterMenu from './UploadsTableFilterMenu'
import UploadsTableToolbarSelectActions from './UploadsTableSelectToolbarActions'
import UploadsTableToolbarActions from './UploadsTableToolbarActions'
import {useLocation} from 'wouter'

type UploadsTableProps = {
  title: string
  subtitle: string
  data: UploadResponse[]
  rowCount: number
  pageIndex: number
  pageSize: number
  order?: string
  orderBy?: string
}

const UploadsTable = memo(function UploadsTable({
  title,
  subtitle,
  data,
  rowCount,
  pageIndex,
  pageSize,
  order,
  orderBy,
}: UploadsTableProps) {
  const {relativePath} = useRoute()
  const [, navigate] = useLocation()

  const columns = useMemo<MRT_ColumnDef<UploadResponse>[]>(
    () => [
      {
        accessorKey: 'upload_name',
        header: 'Name',
        size: 150,
        minSize: 150,
        maxSize: 150,
        Cell: ({cell}) => (
          <ValueControl value={cell.getValue<ProcessStatusType>()} fullWidth />
        ),
      },
      {
        accessorKey: 'upload_id',
        header: 'ID',
        maxsize: 150,
        enableSorting: false,
        Cell: ({cell}) => (
          <ValueControl value={cell.getValue<ProcessStatusType>()}>
            <IdValue />
            <CopyToClipboard sx={{color: 'inherit'}} />
          </ValueControl>
        ),
      },
      {
        accessorKey: 'upload_create_time',
        header: 'Create Time',
        maxsize: 150,
        enableSorting: false,
        Cell: ({cell}) => (
          <ValueControl value={cell.getValue<string>()}>
            <DateTimeValue variant='datetime' />
          </ValueControl>
        ),
      },

      {
        accessorKey: 'published',
        header: 'Visbililty',
        size: 150,
        Cell: ({row}) => (
          <PublishedStatus
            published={row.original.published}
            with_embargo={row.original.with_embargo}
          />
        ),
      },

      {
        accessorKey: 'process_status',
        header: 'Status',
        Cell: ({cell}) => (
          <ProcessStatus status={cell.getValue<ProcessStatusType>()} />
        ),
      },
    ],

    [relativePath],
  )

  return (
    <>
      <PageTitle title={title} subtitle={subtitle} />
      <UploadsTableFilterMenu />
      <NomadTable
        paginationType='page'
        onRowClick={(data) => {
          if (typeof data.upload_id === 'string')
            navigate(relativePath(data.upload_id))
        }}
        columns={columns}
        data={data}
        rowCount={rowCount}
        pageSize={pageSize}
        pageIndex={pageIndex}
        order={order}
        orderBy={orderBy}
        rowContextMenuItems={(row) => [
          <MenuItem key='edit' onClick={() => console.info('Edit', row)}>
            <EditIcon sx={{mr: 1}} />
            Edit
          </MenuItem>,
          <MenuItem key='delete' onClick={() => console.info('Delete', row)}>
            <DeleteIcon sx={{mr: 1}} />
            Delete
          </MenuItem>,
        ]}
        toolbarActions={(table) => {
          return <UploadsTableToolbarActions table={table} />
        }}
        toolbarSelectActions={(table) => {
          return <UploadsTableToolbarSelectActions table={table} />
        }}
      />
    </>
  )
})

export default UploadsTable
