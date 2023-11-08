import MoreVertIcon from '@mui/icons-material/MoreVert'
import {Box} from '@mui/material'
import {PaginationState, SortingState} from '@tanstack/react-table'
import MaterialReactTable, {
  MRT_ColumnDef,
  MRT_FullScreenToggleButton,
  MRT_ShowHideColumnsButton,
  MRT_TableInstance,
  MRT_Updater,
  MaterialReactTableProps,
} from 'material-react-table'
import {ReactNode, memo} from 'react'
import {useLocation} from 'wouter'

import TablePaginationActions from './TablePaginationActions'
import {useTableNavigation} from './useTableNavigation'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
interface NomadTableProps<TData extends Record<string, any>>
  extends Omit<MaterialReactTableProps<TData>, 'data' | 'columns'> {
  columns: MRT_ColumnDef<TData>[]
  data: TData[]
  // TODO: implement load-more and inifinite pagination
  paginationType: 'none' | 'page'
  pageIndex: number
  pageSize: number
  order?: string
  orderBy?: string
  /** Called when a row is clicked. */
  onRowClick?: (data: TData) => void
  /** The items for the row's context menu. */
  rowContextMenuItems?: (data: TData) => ReactNode[]
  /** Additional row actions, rendered in front of the rows context menu button. */
  rowActions?: (data: TData) => ReactNode
  /** General actions for the whole table rendered in the top toolbar. */
  toolbarActions?: (table: MRT_TableInstance<TData>) => ReactNode
  /** Actions rendered in the top toolbar if one or many rows of the table are selected. */
  toolbarSelectActions?: (table: MRT_TableInstance<TData>) => ReactNode
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function NomadTable<TData extends Record<string, any>>(
  props: NomadTableProps<TData>,
) {
  const {
    paginationType,
    pageIndex,
    pageSize,
    orderBy,
    order,
    rowContextMenuItems,
    rowActions,
    onRowClick,
    ...tableProps
  } = props

  const {
    positionToolbarAlertBanner = 'top',
    enableColumnFilters = false,
    enableGlobalFilter = false,
    enableColumnActions = false,
    manualPagination = true,
    manualSorting = true,
    positionActionsColumn = 'last',
    enableStickyHeader = true,
    selectAllMode = 'page',
    muiTablePaginationProps = {
      ActionsComponent: TablePaginationActions,
    },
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

  return (
    <MaterialReactTable
      enableColumnOrdering={false}
      enablePinning={false}
      enableRowSelection={true}
      selectAllMode={selectAllMode}
      enableStickyHeader={enableStickyHeader}
      positionActionsColumn={positionActionsColumn}
      positionToolbarAlertBanner={positionToolbarAlertBanner}
      enableColumnFilters={enableColumnFilters}
      enablePagination={enablePagination}
      enableGlobalFilter={enableGlobalFilter}
      enableColumnActions={enableColumnActions}
      manualPagination={manualPagination}
      displayColumnDefOptions={{
        // don't display actions column header
        'mrt-row-actions': {
          header: '',
          size: 0,
        },
      }}
      icons={{
        // override the horiz icon to a vert icon
        MoreHorizIcon: () => <MoreVertIcon />,
      }}
      muiTopToolbarProps={{
        sx: {
          borderTopRightRadius: 8,
          borderTopLeftRadius: 8,
        },
      }}
      muiBottomToolbarProps={{
        sx: {
          borderBottomLeftRadius: 8,
          borderBottomRightRadius: 8,
        },
      }}
      renderRowActionMenuItems={
        rowContextMenuItems &&
        ((props) => rowContextMenuItems(props.row.original))
      }
      renderRowActions={
        rowActions && ((props) => rowActions(props.row.original))
      }
      renderToolbarInternalActions={({table}) => {
        const isRowSelected = table.getSelectedRowModel().flatRows.length !== 0
        const color = isRowSelected ? 'background.paper' : 'default'

        return (
          <Box
            sx={{
              display: 'flex',
              color: color,
            }}
          >
            {isRowSelected ? (
              props.toolbarSelectActions && props.toolbarSelectActions(table)
            ) : (
              <>
                {props.toolbarActions && props.toolbarActions(table)}
                <MRT_ShowHideColumnsButton sx={{color: color}} table={table} />
                <MRT_FullScreenToggleButton sx={{color: color}} table={table} />
              </>
            )}
          </Box>
        )
      }}
      muiTableBodyCellProps={{
        sx: (theme) => ({
          color: theme.palette.text.secondary,
        }),
      }}
      muiTableBodyRowProps={({row}) => ({
        onClick: onRowClick ? () => onRowClick(row.original) : undefined,
        sx: {
          cursor: onRowClick ? 'pointer' : 'default',
        },
      })}
      muiTableHeadRowProps={{
        sx: {
          boxShadow: 'inherit',
        },
      }}
      muiToolbarAlertBannerProps={{
        sx: {
          color: 'background.paper',
          bgcolor: 'primary.main',
          border: 'none',
        },
      }}
      manualSorting={manualSorting}
      muiTablePaginationProps={muiTablePaginationProps}
      onPaginationChange={handlePaginationChange}
      onSortingChange={handleSortingChange}
      initialState={{
        density: 'comfortable',
      }}
      state={{
        pagination,
        sorting,
      }}
      {...restTableProps}
    />
  )
}

export default memo(NomadTable) as typeof NomadTable
