import {Link as MuiLink} from '@mui/material'
import {PaginationState, SortingState} from '@tanstack/react-table'
import MaterialReactTable, {
  MRT_ColumnDef,
  MRT_Updater,
} from 'material-react-table'
import {memo, useMemo} from 'react'
import {Link, useLocation} from 'wouter'
import {useRoute} from '../../hooks/useRoute'
import {useTableNavigation} from '../../hooks/useTableNavigation'
import {UploadResponse} from '../../models/responseModels'
import TablePaginationActions from '../table/TablePaginationActions'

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
  const sorting = orderBy ? [{id: orderBy, desc: order === 'desc'}] : []
  const pagination = {
    pageIndex,
    pageSize,
  }
  const {getPaginationChangeURL, getSortingChangeURL} = useTableNavigation()
  const handlePaginationChange = (updater: MRT_Updater<PaginationState>) => {
    const newPagination =
      updater instanceof Function ? updater(pagination) : updater
    const newURL = getPaginationChangeURL(newPagination)
    navigate(newURL)
  }

  const handleSortingChange = (updater: MRT_Updater<SortingState>) => {
    const newSorting = updater instanceof Function ? updater(sorting) : updater
    const newURL = getSortingChangeURL(newSorting)
    navigate(newURL)
  }

  const columns = useMemo<MRT_ColumnDef<UploadResponse>[]>(
    () => [
      {
        accessorKey: 'upload_id',
        header: 'ID',
        size: 150,
      },
      {
        accessorKey: 'upload_name',
        header: 'Name',
        size: 150,
        Cell: ({row, renderedCellValue}) => (
          <MuiLink
            component={Link}
            to={relativePath(row.original.upload_id || '')}
          >
            {renderedCellValue || row.original.upload_id}
          </MuiLink>
        ),
      },
    ],

    [relativePath],
  )

  return (
    <MaterialReactTable
      columns={columns}
      data={data}
      enableColumnOrdering
      enablePinning
      enableRowSelection
      positionToolbarAlertBanner='bottom'
      enableColumnFilters={false}
      manualPagination
      manualSorting
      muiTablePaginationProps={{
        ActionsComponent: TablePaginationActions,
      }}
      onPaginationChange={handlePaginationChange}
      onSortingChange={handleSortingChange}
      rowCount={rowCount}
      state={{
        pagination,
        sorting,
      }}
    />
  )
})

export default UploadsTable
