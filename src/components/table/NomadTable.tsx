import MoreVertIcon from '@mui/icons-material/MoreVert'
import {Box, TableCellProps} from '@mui/material'
import {PaginationState, SortingState} from '@tanstack/react-table'
import MaterialReactTable, {
  MRT_ColumnDef,
  MRT_FullScreenToggleButton,
  MRT_ShowHideColumnsButton,
  MRT_TableInstance,
  MRT_Updater,
  MaterialReactTableProps,
} from 'material-react-table'
import {ReactNode, useCallback, useMemo} from 'react'

import usePagination from '../routing/usePagination'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ColumnDef<TData extends Record<string, any>> =
  MRT_ColumnDef<TData> & {
    grow?: boolean | number
    center?: boolean
    size?: number
  }

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type NomadTableProps<TData extends Record<string, any>> = Omit<
  MaterialReactTableProps<TData>,
  'data' | 'columns'
> & {
  columns: ColumnDef<TData>[]
  data: TData[]
  // TODO: implement load-more and inifinite pagination
  paginationType: 'none' | 'page'
  /** Called when a row is clicked. */
  onRowClick?: (data: TData) => void
  /**
   * If defined, rows are disabled if the function returns true. Disabled
   * rows cannot be clicked and their context menu is disabled.
   */
  isDisabledRow?: (data: TData) => boolean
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
function format<TData extends Record<string, any>>({
  grow = false,
  size = undefined,
  center = false,
  ...column
}: ColumnDef<TData>): MRT_ColumnDef<TData> {
  const sx: React.CSSProperties = {
    minWidth: 'initial',
    flex: `${typeof grow === 'boolean' ? (grow ? 1 : 0) : grow} 1 auto`,
  }

  if (size) {
    sx[grow ? 'minWidth' : 'width'] = size
  }

  const cellProps: TableCellProps = {
    sx,
    align: center ? 'center' : 'left',
  }

  return {
    muiTableHeadCellProps: cellProps,
    muiTableBodyCellProps: cellProps,
    ...column,
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function NomadTable<TData extends Record<string, any>>(
  props: NomadTableProps<TData>,
) {
  const {
    paginationType,
    rowContextMenuItems,
    rowActions,
    onRowClick,
    isDisabledRow = () => false,
    columns,
    ...tableProps
  } = props

  const mrtColumns = useMemo(() => columns.map(format), [columns])

  const {
    positionToolbarAlertBanner = 'top',
    layoutMode = 'grid',
    enableColumnFilters = false,
    enableGlobalFilter = false,
    enableColumnActions = false,
    manualPagination = true,
    manualSorting = true,
    positionActionsColumn = 'last',
    enableStickyHeader = true,
    selectAllMode = 'page',
    ...restTableProps
  } = tableProps

  const [pagination, setPagination] = usePagination()

  const state = {
    sorting: pagination.order_by
      ? [{id: pagination.order_by, desc: pagination.order === 'desc'}]
      : [],
    pagination: {
      pageIndex: pagination.page - 1,
      pageSize: pagination.page_size,
    },
  }

  const enablePagination = paginationType !== 'none'

  const handlePaginationChange = useCallback(
    (updater: MRT_Updater<PaginationState>) => {
      const pagination =
        updater instanceof Function ? updater(state.pagination) : updater
      setPagination({
        page: pagination.pageIndex + 1,
        page_size: pagination.pageSize,
      })
    },
    [setPagination, state.pagination],
  )

  const handleSortingChange = useCallback(
    (updater: MRT_Updater<SortingState>) => {
      const newSorting =
        updater instanceof Function ? updater(state.sorting) : updater
      setPagination({
        order_by: newSorting[0]?.id,
        order:
          newSorting[0]?.desc === undefined
            ? undefined
            : newSorting[0].desc
            ? 'desc'
            : 'asc',
      })
    },
    [setPagination, state.sorting],
  )

  return (
    <MaterialReactTable
      columns={mrtColumns}
      layoutMode={layoutMode}
      enableColumnOrdering={false}
      enablePinning={false}
      enableRowSelection={!!restTableProps.toolbarSelectActions}
      enableRowActions={!!rowContextMenuItems}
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
        'mrt-row-select': {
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
        sx: {
          flex: '0 1 auto',
          width: 64,
          minWidth: 'initial',
          maxWidth: 'initial',
          '&>.MuiIconButton-root': {
            opacity: 1,
            transition: 'initial',
          },
        },
      }}
      muiTableHeadCellProps={{
        sx: {
          flex: '0 1 auto',
          width: 64,
          minWidth: 'initial',
          maxWidth: 'initial',
        },
      }}
      muiTableBodyRowProps={({row}) => ({
        onClick:
          onRowClick && !isDisabledRow(row.original)
            ? () => onRowClick(row.original)
            : undefined,
        sx: {
          '&>.MuiTableCell-root': {
            color: (theme) =>
              isDisabledRow(row.original)
                ? theme.palette.action.disabled
                : 'inherit',
          },
          cursor:
            onRowClick && !isDisabledRow(row.original) ? 'pointer' : 'default',
        },
      })}
      muiTableHeadRowProps={{
        sx: {
          boxShadow: 'inherit',
        },
      }}
      muiToolbarAlertBannerProps={{
        sx: {
          color: 'primary.contrastText',
          bgcolor: 'primary.main',
          border: 'none',
        },
      }}
      manualSorting={manualSorting}
      onPaginationChange={handlePaginationChange}
      onSortingChange={handleSortingChange}
      rowCount={pagination.total}
      initialState={{
        density: 'comfortable',
      }}
      state={state}
      {...restTableProps}
    />
  )
}
