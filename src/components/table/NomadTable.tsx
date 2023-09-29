import {ReactNode, memo} from 'react'
import TablePaginationActions from './TablePaginationActions'
import MaterialReactTable, {
  MRT_Cell,
  MRT_ColumnDef,
  MRT_Row,
  MRT_TableInstance,
  MRT_Updater,
  MaterialReactTableProps,
} from 'material-react-table'
import {useTableNavigation} from '../../hooks/useTableNavigation'
import {Link, useLocation} from 'wouter'
import {PaginationState, SortingState} from '@tanstack/react-table'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
interface NomadTableProps<TData extends Record<string, any>>
  extends Omit<
    MaterialReactTableProps<TData>,
    'data' | 'columns' | 'enableRowActions'
  > {
  // TODO: implement load-more and inifinite pagination
  paginationType: 'none' | 'page'
  columns: MRT_ColumnDef<TData>[]
  data: TData[]
  pageIndex: number
  pageSize: number
  order?: string
  orderBy?: string
  rowProps?: {
    onClick?: (data: TData) => void
    to?: (data: TData) => string
  }
  enableRowActions?: boolean
  renderRowActionMenuItems?: (props: {
    closeMenu: () => void
    row: MRT_Row<TData>
    table: MRT_TableInstance<TData>
  }) => ReactNode[]
  renderRowActions?: (props: {
    cell: MRT_Cell<TData>
    row: MRT_Row<TData>
    table: MRT_TableInstance<TData>
  }) => ReactNode
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function NomadTable<TData extends Record<string, any>>(
  props: NomadTableProps<TData>,
) {
  const {paginationType, pageIndex, pageSize, orderBy, order, ...tableProps} =
    props

  const {
    positionToolbarAlertBanner = 'bottom',
    enableColumnFilters = false,
    enableGlobalFilter = false,
    enableColumnActions = false,
    manualPagination = true,
    manualSorting = true,
    enableRowActions = true,
    positionActionsColumn = 'last',
    muiTablePaginationProps = {
      ActionsComponent: TablePaginationActions,
    },
    rowProps,
    ...restTableProps
  } = tableProps

  const sorting = orderBy ? [{id: orderBy, desc: order === 'desc'}] : []
  const pagination = {
    pageIndex,
    pageSize,
  }
  const enablePagination = paginationType !== 'none'

  const [, navigate] = useLocation()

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

  const rowToProp = rowProps?.to
  const rowOnClickProp = rowProps?.onClick

  return (
    <MaterialReactTable
      enableColumnOrdering={false}
      enablePinning={false}
      enableRowSelection={true}
      enableRowActions={enableRowActions}
      positionActionsColumn={positionActionsColumn}
      positionToolbarAlertBanner={positionToolbarAlertBanner}
      enableColumnFilters={enableColumnFilters}
      enablePagination={enablePagination}
      enableGlobalFilter={enableGlobalFilter}
      enableColumnActions={enableColumnActions}
      manualPagination={manualPagination}
      muiTableBodyRowProps={({row}) => ({
        component: rowToProp ? Link : undefined,
        to: rowToProp ? rowToProp(row.original) : undefined,
        onClick: () =>
          rowOnClickProp ? rowOnClickProp(row.original) : undefined,
        sx: {
          cursor: rowProps ? 'pointer' : 'default',
        },
      })}
      manualSorting={manualSorting}
      muiTablePaginationProps={muiTablePaginationProps}
      onPaginationChange={handlePaginationChange}
      onSortingChange={handleSortingChange}
      state={{
        pagination,
        sorting,
      }}
      {...restTableProps}
    />
  )
}

export default memo(NomadTable) as typeof NomadTable
