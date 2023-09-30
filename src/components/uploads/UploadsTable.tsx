import {MRT_Cell, MRT_ColumnDef} from 'material-react-table'
import {memo, useMemo} from 'react'
import {useRoute} from '../../hooks/useRoute'
import {UploadResponse} from '../../models/responseModels'
import ProcessStatus from '../ui/ProcessStatus'
import {ContentCopy} from '@mui/icons-material'
import NomadTable from '../table/NomadTable'
import {useLocation} from 'wouter'
import {MenuItem} from '@mui/material'

type UploadsTableProps = {
  data: UploadResponse[]
  rowCount: number
  pageIndex: number
  pageSize: number
  order?: string
  orderBy?: string
}

const UploadsTable = memo(function UploadsTable({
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
        accessorKey: 'upload_id',
        header: 'ID',
        size: 150,
        enableSorting: false,
        enableClickToCopy: true,
        muiTableBodyCellCopyButtonProps: {
          fullWidth: true,
          startIcon: <ContentCopy />,
          sx: {
            justifyContent: 'flex-start',
          },
        },
      },
      {
        accessorKey: 'upload_name',
        header: 'Name',
        size: 150,
      },
      {
        accessorKey: 'process_status',
        header: 'Process Status',
        size: 150,
        Cell: ({cell}: {cell: MRT_Cell}) => (
          <ProcessStatus status={cell.getValue<string>()} />
        ),
      },
    ],

    [relativePath],
  )

  return (
    <NomadTable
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
          Edit
        </MenuItem>,
        <MenuItem key='delete' onClick={() => console.info('Delete', row)}>
          Delete
        </MenuItem>,
      ]}
    />
  )
})

export default UploadsTable
