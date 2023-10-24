import {MRT_ColumnDef} from 'material-react-table'
import {memo, useMemo} from 'react'
import {useRoute} from '../../hooks/useRoute'
import {UploadResponse} from '../../models/responseModels'
import ProcessStatus, {type ProcessStatusType} from '../ui/ProcessStatus'
import NomadTable from '../table/NomadTable'
import {useLocation} from 'wouter'
import {MenuItem} from '@mui/material'
import DeleteIcon from '@mui/icons-material/Delete'
import EditIcon from '@mui/icons-material/Edit'
import UploadsTableFilterMenu from './UploadsTableFilterMenu'
import UploadsTableToolbarActions from './UploadsTableToolbarActions'
import PublishedStatus from '../ui/PublishedStatus'
import ValueControl from '../values/ValueControl'
import IdValue from '../values/IdValue'
import CopyToClipboard from '../values/CopyToClipboard'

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
        accessorKey: 'process_status',
        header: 'Process Status',
        size: 150,
        Cell: ({cell}) => (
          <ProcessStatus status={cell.getValue<ProcessStatusType>()} />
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
    ],

    [relativePath],
  )

  return (
    <NomadTable
      title={title}
      subtitle={subtitle}
      paginationType='page'
      rowProps={{
        onClick: (original) => {
          if (typeof original.upload_id === 'string')
            navigate(relativePath(original.upload_id))
        },
      }}
      columns={columns}
      data={data}
      rowCount={rowCount}
      pageSize={pageSize}
      pageIndex={pageIndex}
      order={order}
      orderBy={orderBy}
      enableRowActions={true}
      renderRowActionMenuItems={({row}) => [
        <MenuItem key='edit' onClick={() => console.info('Edit', row)}>
          <EditIcon sx={{mr: 1}} />
          Edit
        </MenuItem>,
        <MenuItem key='delete' onClick={() => console.info('Delete', row)}>
          <DeleteIcon sx={{mr: 1}} />
          Delete
        </MenuItem>,
      ]}
      renderTopToolbarCustomActions={({table}) => {
        return <UploadsTableFilterMenu table={table} />
      }}
      toolbarActions={(table) => {
        return <UploadsTableToolbarActions table={table} />
      }}
    />
  )
})

export default UploadsTable
