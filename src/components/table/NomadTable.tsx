import {ReactNode, memo} from 'react'
import TablePaginationActions from './TablePaginationActions'
import MaterialReactTable, {
  MRT_Cell,
  MRT_ColumnDef,
  MRT_FullScreenToggleButton,
  MRT_Row,
  MRT_ShowHideColumnsButton,
  MRT_TableInstance,
  MRT_Updater,
  MaterialReactTableProps,
} from 'material-react-table'
import {useTableNavigation} from '../../hooks/useTableNavigation'
import {Link, useLocation} from 'wouter'
import {PaginationState, SortingState} from '@tanstack/react-table'
import {Box} from '@mui/material'
import MoreVertIcon from '@mui/icons-material/MoreVert'
import NomadTableTitle from './NomadTableTitle'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
interface NomadTableProps<TData extends Record<string, any>>
  extends Omit<
    MaterialReactTableProps<TData>,
    'data' | 'columns' | 'enableRowActions'
  > {
  // TODO: implement load-more and inifinite pagination
  paginationType: 'none' | 'page'
  columns: MRT_ColumnDef<TData>[]
  title?: string
  subtitle?: string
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
  toolbarActions?: (table: MRT_TableInstance<TData>) => ReactNode
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function NomadTable<TData extends Record<string, any>>(
  props: NomadTableProps<TData>,
) {
  const {
    title,
    subtitle,
    paginationType,
    pageIndex,
    pageSize,
    orderBy,
    order,
    ...tableProps
  } = props

  const {
    positionToolbarAlertBanner = 'bottom',
    enableColumnFilters = false,
    enableGlobalFilter = false,
    enableColumnActions = false,
    manualPagination = true,
    manualSorting = true,
    enableRowActions = true,
    positionActionsColumn = 'last',
    enableStickyHeader = true,
    selectAllMode = 'page',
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
    <Box sx={{paddingTop: (theme) => theme.spacing(5)}}>
      {(title || subtitle) && (
        <NomadTableTitle title={title} subtitle={subtitle} />
      )}
      <MaterialReactTable
        enableColumnOrdering={false}
        enablePinning={false}
        enableRowSelection={true}
        selectAllMode={selectAllMode}
        enableStickyHeader={enableStickyHeader}
        enableRowActions={enableRowActions}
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
        muiTopToolbarProps={({table}) => ({
          sx: {
            bgcolor:
              table.getSelectedRowModel().flatRows.length !== 0
                ? 'primary.main'
                : 'default',
          },
        })}
        renderToolbarInternalActions={({table}) => {
          const color =
            table.getSelectedRowModel().flatRows.length !== 0
              ? 'background.paper'
              : 'default'

          return (
            <Box
              sx={{
                color: color,
                display: 'flex',
              }}
            >
              {props.toolbarActions && props.toolbarActions(table)}
              <MRT_ShowHideColumnsButton sx={{color: color}} table={table} />
              <MRT_FullScreenToggleButton sx={{color: color}} table={table} />
            </Box>
          )
        }}
        muiTableBodyCellProps={{
          sx: (theme) => ({
            color: theme.palette.text.secondary,
          }),
        }}
        muiTableBodyRowProps={({row}) => ({
          component: rowToProp ? Link : undefined,
          to: rowToProp ? rowToProp(row.original) : undefined,
          onClick: () =>
            rowOnClickProp ? rowOnClickProp(row.original) : undefined,
          sx: {
            cursor: rowProps ? 'pointer' : 'default',
          },
        })}
        muiTablePaperProps={{
          sx: {
            borderRadius: '0',
            border: '1px #e0e0e0',
          },
        }}
        muiToolbarAlertBannerProps={{
          sx: {
            bgcolor: 'inherit',
            color: 'inherit',
          },
        }}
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
    </Box>
  )
}

export default memo(NomadTable) as typeof NomadTable
