import {
  Box,
  Button,
  TableCellProps,
  TextFieldProps,
  Theme,
  ThemeProvider,
  Typography,
  createTheme,
  useTheme,
} from '@mui/material'
import {Stack} from '@mui/system'
import {
  PaginationState,
  RowSelectionState,
  SortingState,
} from '@tanstack/react-table'
import {
  MRT_Cell,
  type MRT_ColumnDef,
  MRT_GlobalFilterTextField,
  MRT_LinearProgressBar,
  MRT_ShowHideColumnsButton,
  MRT_TableInstance,
  MRT_TablePagination,
  MRT_TableState,
  MRT_ToolbarAlertBanner,
  MRT_ToolbarDropZone,
  MRT_ToolbarInternalButtons,
  MRT_Updater,
  MaterialReactTable,
  useMaterialReactTable,
} from 'material-react-table'
import {
  CSSProperties,
  MouseEvent,
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

import {parseFromValuesOrFunc} from '../../utils/utils'
import {MoreVertIcon} from '../misc/icons'
import styles from './ControlledDataTable.module.css'
import RowContextMenu from './RowContextMenu'
import RowTooltip, {RowTooltipHandle} from './RowTooltip'
import TableText from './TableText'
import {
  RowLink,
  isInteractiveRowChild,
  useRowNavigation,
} from './useRowNavigation'

const bodyCellProps: TableCellProps = {
  className: styles.bodyCell,
}

const actionsCellProps: TableCellProps = {
  className: `${styles.bodyCell} ${styles.actionsCell}`,
  onClick: (event: MouseEvent) => event.stopPropagation(),
}

const headCellProps: TableCellProps = {
  className: styles.headCell,
}

const headRowProps = {
  className: styles.headRow,
}

function rowClassName(disabled: boolean, clickable: boolean) {
  if (disabled) return `${styles.bodyRow} ${styles.bodyRowDisabled}`
  if (clickable) return `${styles.bodyRow} ${styles.bodyRowClickable}`
  return styles.bodyRow
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function format<TData extends Record<string, any>>({
  grow = false,
  size = undefined,
  center = false,
  align = undefined,
  ...column
}: ColumnDef<TData>): MRT_ColumnDef<TData> {
  const style: CSSProperties = {
    minWidth: 'initial',
    flex: `${typeof grow === 'boolean' ? (grow ? 1 : 0) : grow} 1 auto`,
  }

  if (size) {
    style[grow ? 'minWidth' : 'width'] = size
  }

  const cellProps: TableCellProps = {
    style,
    align: align ?? (center ? 'center' : 'left'),
  }

  return {
    muiTableHeadCellProps: cellProps,
    muiTableBodyCellProps: cellProps,
    ...column,
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type BaseTableData = Record<string, any>

export type ColumnDef<TData extends BaseTableData> = MRT_ColumnDef<TData> & {
  grow?: boolean | number
  center?: boolean
  align?: TableCellProps['align']
  size?: number
}

type GlobalSearchProps = {
  position?: 'left' | 'right'
  textFieldProps?: TextFieldProps
  value?: string
  onChange?: (value: string) => void
  manual?: boolean
}

export type TableProps<TData extends BaseTableData> = {
  columns: ColumnDef<TData>[]
  data: TData[]
  // TODO: implement load-more and infinite pagination
  paginationType: 'none' | 'page'
  pagePaginationMode?: 'legacy' | 'mrt'
  /** Called when a row is clicked. */
  onRowClick?: (data: TData) => void
  /** Called when the pointer enters a row. */
  onRowHover?: (data: TData) => void
  /** Called when the pointer leaves a row. */
  onRowHoverEnd?: (data: TData) => void
  /** Called when a row receives keyboard focus. */
  onRowFocus?: (data: TData) => void
  /** Called when keyboard focus leaves a row. */
  onRowBlur?: (data: TData) => void
  /**
   * Returns a TanStack Router navigation target for a row. When set, rows act
   * as links: plain click navigates within the SPA while ctrl/cmd/shift+click
   * and middle-click open the target in a new tab. Takes precedence over
   * `onRowClick`.
   */
  getRowLink?: (data: TData) => RowLink | undefined
  /** Accessible name for a focusable row navigation target. */
  getRowLinkLabel?: (data: TData) => string
  /**
   * If defined, rows are disabled if the function returns true. Disabled
   * rows cannot be clicked and their context menu is disabled.
   */
  isDisabledRow?: (data: TData) => boolean
  /** If defined, rows show the returned tooltip while hovered. */
  getRowTooltip?: (data: TData) => ReactNode | undefined
  /** The items for the row's context menu. */
  rowContextMenuItems?: (data: TData) => ReactNode[]
  /** Additional row actions, rendered in front of the rows context menu button. */
  rowActions?: (data: TData) => ReactNode
  /** General actions for the whole table rendered on the left of the top toolbar. */
  toolbarCustomActions?: (table: MRT_TableInstance<TData>) => ReactNode
  /** General actions for the whole table rendered on the right of the top toolbar. */
  toolbarActions?: (table: MRT_TableInstance<TData>) => ReactNode
  /** Actions rendered in the top toolbar if one or many rows of the table are selected. */
  toolbarSelectActions?: (table: MRT_TableInstance<TData>) => ReactNode
  /** The label for the table's data. */
  entityLabel?: string
  /** Custom message shown when table has no rows. */
  noDataMessage?: string
  /** Row id getter, if unset the index is used. */
  getRowId?: (data: TData) => string
  /** The initial state of the table. */
  initialState?: Partial<MRT_TableState<TData>>
  enableColumnOrdering?: boolean
  enableColumnDragging?: boolean
  enableColumnPinning?: boolean
  onSelectedChange?: (selectedRows: TData[] | 'all') => void
  paginationAPIType?: 'cursor' | 'offset'
  /** Enables stacked custom toolbar content (e.g. multi-line search + filters). */
  stackedToolbarContent?: boolean
  /** Optional config for MRT's built-in global search field. */
  globalSearch?: GlobalSearchProps
  /**
   * Whether to render the Show/Hide columns button in MRT's default internal
   * actions location. Disable this when the button should be rendered from
   * `toolbarCustomActions` or `toolbarActions` instead. Defaults to true.
   */
  enableInternalShowHideColumnsButton?: boolean
  /** Whether to render the table's bottom toolbar. */
  enableBottomToolbar?: boolean
}

export type Pagination = {
  order_by?: string
  order?: 'asc' | 'desc'
  page_size: number
  page: number
  total: number
  page_after_value?: string
  next_page_after_value?: string
}

export type DataTableProps<TData extends BaseTableData> = TableProps<TData> & {
  pagination: Pagination
  onPaginationChange?: (update: Partial<Pagination>) => void
  /** Whether a cursor page request is currently in flight. */
  paginationLoading?: boolean
}

const ArrayCellRenderer = ({value}: {value: unknown}) => {
  if (Array.isArray(value)) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
          maxHeight: 150,
          overflow: 'hidden',
          '&:hover': {
            overflow: 'auto',
          },
        }}
      >
        {value.map((item, index) => (
          <TableText key={index} value={item as string} />
        ))}
      </Box>
    )
  }
  return <TableText value={value as string} />
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function ControlledDataTable<TData extends Record<string, any>>({
  columns,
  data,
  onRowHover,
  onRowHoverEnd,
  onRowFocus,
  onRowBlur,
  rowContextMenuItems,
  rowActions,
  onRowClick,
  getRowLink,
  getRowLinkLabel,
  entityLabel,
  noDataMessage,
  getRowId,
  isDisabledRow = () => false,
  getRowTooltip,
  onPaginationChange,
  onSelectedChange,
  pagination,
  toolbarCustomActions,
  toolbarSelectActions,
  toolbarActions,
  paginationType,
  pagePaginationMode = 'legacy',
  initialState,
  enableColumnOrdering,
  enableColumnDragging,
  enableColumnPinning = false,
  paginationAPIType = 'offset',
  stackedToolbarContent = true,
  globalSearch,
  enableInternalShowHideColumnsButton = true,
  enableBottomToolbar = true,
  paginationLoading = false,
}: DataTableProps<TData>) {
  'use no memo'

  const positionGlobalFilter = globalSearch?.position ?? 'right'
  const muiSearchTextFieldProps = globalSearch?.textFieldProps
  const globalFilter = globalSearch?.value
  const onGlobalFilterChange = globalSearch?.onChange
  const manualFiltering = globalSearch?.manual ?? false

  const theme = useTheme()
  const buildRowNavigation = useRowNavigation()
  const rowTooltip = useRef<RowTooltipHandle>(null)
  const getRowTooltipTitle = useCallback(
    (data: unknown) => getRowTooltip?.(data as TData),
    [getRowTooltip],
  )
  const enhancedColumns: MRT_ColumnDef<TData>[] = useMemo(() => {
    return columns.map((column) => {
      const originalColumn = format(column)

      if (!originalColumn.Cell) {
        return {
          ...originalColumn,
          Cell: ({cell}: {cell: MRT_Cell<TData>}) => (
            <ArrayCellRenderer value={cell.getValue()} />
          ),
        }
      }

      return originalColumn
    })
  }, [columns])
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const state = {
    pagination: {
      pageIndex: Math.max((pagination.page ?? 1) - 1, 0),
      pageSize: pagination.page_size,
    },
    sorting: pagination.order_by
      ? [{id: pagination.order_by, desc: pagination.order === 'desc'}]
      : [],
    rowSelection,
    ...(globalFilter !== undefined ? {globalFilter} : {}),
  }

  const useMrtPagePagination =
    paginationType === 'page' && pagePaginationMode === 'mrt'

  const handlePaginationChange = useCallback(
    (update: Partial<Pagination>) => {
      onPaginationChange?.(update)
    },
    [onPaginationChange],
  )

  const handleSortingChange = useCallback(
    (updater: MRT_Updater<SortingState>) => {
      const newSorting =
        updater instanceof Function ? updater(state.sorting) : updater
      onPaginationChange?.({
        order_by: newSorting[0]?.id,
        order:
          newSorting[0]?.desc === undefined
            ? undefined
            : newSorting[0].desc
              ? 'desc'
              : 'asc',
      })
    },
    [onPaginationChange, state.sorting],
  )

  const handleSelectedChange = useCallback(
    (updater: MRT_Updater<RowSelectionState>) => {
      const newRowSelection =
        updater instanceof Function ? updater(rowSelection) : updater
      setRowSelection(newRowSelection)
    },
    [rowSelection],
  )

  const handleTablePaginationChange = useCallback(
    (updater: MRT_Updater<PaginationState>) => {
      const newPagination =
        updater instanceof Function ? updater(state.pagination) : updater

      onPaginationChange?.({
        page: newPagination.pageIndex + 1,
        page_size: newPagination.pageSize,
      })
    },
    [onPaginationChange, state.pagination],
  )

  const handleGlobalFilterChange = useCallback(
    (updater: MRT_Updater<string>) => {
      const nextValue =
        updater instanceof Function ? updater(globalFilter ?? '') : updater
      onGlobalFilterChange?.(nextValue ?? '')
    },
    [globalFilter, onGlobalFilterChange],
  )

  const renderBottomToolbar = useCallback(() => {
    if (paginationAPIType === 'cursor') {
      const total = Number.isFinite(pagination.total)
        ? pagination.total
        : data.length
      const nextPageAfterValue = pagination.next_page_after_value
      const canLoadMore =
        !paginationLoading &&
        !!nextPageAfterValue &&
        nextPageAfterValue !== pagination.page_after_value

      return (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'row',
            width: '100%',
            justifyContent: 'space-between',
            padding: theme.spacing(1),
          }}
        >
          <Box sx={{display: 'flex', alignItems: 'center'}}>
            <Typography>
              {Math.min(data.length, total)} of {total}
            </Typography>
          </Box>
          <Button
            aria-busy={paginationLoading}
            aria-label={paginationLoading ? 'Load More (loading)' : 'Load More'}
            onClick={() => {
              if (!canLoadMore) return
              handlePaginationChange({
                page_after_value: nextPageAfterValue,
              })
            }}
            disabled={!canLoadMore}
            variant='contained'
          >
            {paginationLoading ? 'Loading…' : 'Load More'}
          </Button>
        </Box>
      )
    }

    if (paginationType === 'page' && pagePaginationMode === 'legacy') {
      return (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'row',
            width: '100%',
            justifyContent: 'space-between',
            padding: theme.spacing(1),
          }}
        >
          <Box sx={{display: 'flex', alignItems: 'center'}}>
            <Typography>
              {Math.min(pagination.page_size, pagination.total)} of{' '}
              {pagination.total}
            </Typography>
          </Box>
          <Button
            onClick={() =>
              handlePaginationChange({
                page_size: pagination.page_size + 50,
              })
            }
            disabled={pagination.total <= pagination.page_size}
            variant='contained'
          >
            Load More
          </Button>
        </Box>
      )
    }

    return null
  }, [
    pagination,
    data.length,
    handlePaginationChange,
    paginationLoading,
    paginationAPIType,
    paginationType,
    pagePaginationMode,
    theme,
  ])

  const table = useMaterialReactTable({
    columns: enhancedColumns,
    data,
    positionToolbarAlertBanner: 'top',
    layoutMode: 'grid',
    enableColumnFilters: false,
    enableRowSelection: !!toolbarSelectActions,
    enableRowActions: !!rowContextMenuItems || !!rowActions,
    enableGlobalFilter: true,
    manualFiltering,
    enableColumnActions: false,
    enableColumnDragging: enableColumnDragging,
    enableColumnOrdering: enableColumnOrdering,
    manualPagination: true,
    enablePagination: useMrtPagePagination,
    manualSorting: true,
    // Important: without explicitly setting this, TanStack Table sorting will break if
    // the first value in a column is undefined, see https://github.com/TanStack/table/issues/5832
    sortDescFirst: true,
    positionActionsColumn: 'last',
    enableColumnPinning: enableColumnPinning,
    enableBottomToolbar,
    enableStickyHeader: true,
    selectAllMode: 'page',
    paginationDisplayMode: 'pages',
    muiPaginationProps: useMrtPagePagination
      ? {
          showFirstButton: true,
          showLastButton: true,
        }
      : undefined,
    onPaginationChange: useMrtPagePagination
      ? handleTablePaginationChange
      : undefined,
    positionGlobalFilter,
    muiSearchTextFieldProps,
    onSortingChange: handleSortingChange,
    onGlobalFilterChange: onGlobalFilterChange
      ? handleGlobalFilterChange
      : undefined,
    onRowSelectionChange: handleSelectedChange,
    rowCount: pagination.total,
    state: state,
    initialState: {
      density: 'comfortable',
      columnPinning: {right: ['mrt-row-actions']},
      ...initialState,
    },
    muiToolbarAlertBannerProps: {
      sx: {
        color: 'background.paper',
        bgcolor: 'primary.main',
        border: 'none',
      },
    },
    getRowId: getRowId,
    localization: {
      selectedCountOfRowCountRowsSelected: `{selectedCount} of {rowCount} ${
        entityLabel ?? 'row'
      }(s) selected`,
      noRecordsToDisplay: noDataMessage ?? 'No records to display',
      noResultsFound: noDataMessage ?? 'No records to display',
    },
    displayColumnDefOptions: {
      // don't display actions column header
      'mrt-row-actions': {
        header: '',
        size: rowActions ? 80 : 0,
        muiTableBodyCellProps: actionsCellProps,
      },
      'mrt-row-select': {
        size: 0,
      },
    },
    icons: {
      // override the horiz icon to a vert icon
      MoreHorizIcon: () => <MoreVertIcon />,
    },
    muiTablePaperProps: {
      sx: {
        backgroundColor: theme.palette.background.paper,
        '& .MuiTableContainer-root': {
          maxHeight: 'initial',
        },
        '& .MuiTableRow-root': {
          backgroundColor: `${theme.palette.background.paper} !important`,
        },
        // MRT paints pinned cells with a darkened base background and a divider
        // shadow: render them like the other cells (and like the unpinned row
        // actions column) instead.
        '& .MuiTableCell-root[data-pinned="true"]:before': {
          backgroundColor: theme.palette.background.paper,
          boxShadow: 'none',
        },
      },
    },
    renderToolbarAlertBannerContent: ({groupedAlert, table}) => {
      const selectedCount = table.getFilteredSelectedRowModel().rows.length
      const totalCount = table.getPrePaginationRowModel().flatRows.length

      return (
        <Stack sx={{p: '0.5rem 1rem'}}>
          {selectedCount > 0 && (
            <span>
              {table.getIsAllRowsSelected()
                ? 'All are selected'
                : `${selectedCount} of ${totalCount} row(s) selected`}
            </span>
          )}
          {groupedAlert}
        </Stack>
      )
    },

    renderTopToolbar: ({table}) => {
      // We needed to get arround the "isStacked" limitation and this is more or
      // less a copy&page from
      // https://github.com/KevinVandy/material-react-table/blob/v2/packages/material-react-table/src/components/toolbar/MRT_TopToolbar.tsx
      const {
        getState,
        options: {
          enableGlobalFilter,
          enablePagination,
          enableToolbarInternalActions,
          muiTopToolbarProps,
          positionGlobalFilter,
          positionPagination,
          positionToolbarAlertBanner,
          positionToolbarDropZone,
          renderTopToolbarCustomActions,
        },
        refs: {topToolbarRef},
      } = table

      const {isFullScreen} = getState()
      const toolbarProps = parseFromValuesOrFunc(muiTopToolbarProps, {table})

      return (
        <Box
          {...toolbarProps}
          ref={(ref: HTMLDivElement) => {
            topToolbarRef.current = ref
            if (toolbarProps?.ref) {
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              ;(toolbarProps.ref as any).current = ref
            }
          }}
          sx={(theme: Theme) => ({
            alignItems: 'flex-start',
            // backgroundColor: getMRTTheme(table, theme).baseBackgroundColor,
            display: 'grid',
            flexWrap: 'wrap-reverse',
            minHeight: '3.6rem',
            overflow: 'hidden',
            transition: 'all 150ms ease-in-out',
            zIndex: 1,
            position: isFullScreen ? 'sticky' : 'relative',
            top: isFullScreen ? '0' : undefined,
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            ...(parseFromValuesOrFunc(toolbarProps?.sx, theme) as any),
          })}
        >
          {positionToolbarAlertBanner === 'top' && (
            <MRT_ToolbarAlertBanner table={table} />
          )}
          {['both', 'top'].includes(positionToolbarDropZone ?? '') && (
            <MRT_ToolbarDropZone table={table} />
          )}
          <Box
            sx={{
              alignItems: 'center',
              boxSizing: 'border-box',
              display: 'flex',
              gap: 1,
              p: '0.5rem',
              position: stackedToolbarContent ? 'relative' : 'absolute',
              right: stackedToolbarContent ? undefined : 0,
              top: stackedToolbarContent ? undefined : 0,
              width: '100%',
            }}
          >
            <Box
              sx={{
                alignItems: 'center',
                display: 'flex',
                flex: 1,
                gap: 1,
                minWidth: 0,
              }}
            >
              <Box
                sx={{
                  flex:
                    enableGlobalFilter && positionGlobalFilter === 'left'
                      ? 1
                      : 0,
                  minWidth: 0,
                  '& .MuiCollapse-root': {
                    width: '100%',
                  },
                  '& .MuiCollapse-wrapper': {
                    width: '100%',
                  },
                  '& .MuiCollapse-wrapperInner': {
                    width: '100%',
                  },
                  '& .MuiFormControl-root': {
                    maxWidth: 'none',
                    width: '100%',
                  },
                }}
              >
                {enableGlobalFilter && positionGlobalFilter === 'left' && (
                  <MRT_GlobalFilterTextField table={table} />
                )}
              </Box>
              {renderTopToolbarCustomActions?.({table})}
            </Box>
            {enableToolbarInternalActions ? (
              <Box
                sx={{
                  alignItems: 'center',
                  display: 'flex',
                  justifyContent: 'flex-end',
                }}
              >
                {enableGlobalFilter && positionGlobalFilter === 'right' && (
                  <MRT_GlobalFilterTextField table={table} />
                )}
                <MRT_ToolbarInternalButtons table={table} />
              </Box>
            ) : (
              enableGlobalFilter &&
              positionGlobalFilter === 'right' && (
                <MRT_GlobalFilterTextField table={table} />
              )
            )}
          </Box>
          {enablePagination &&
            ['both', 'top'].includes(positionPagination ?? '') && (
              <MRT_TablePagination position='top' table={table} />
            )}
          <MRT_LinearProgressBar isTopToolbar table={table} />
        </Box>
      )
    },
    renderTopToolbarCustomActions: ({table}) => {
      return toolbarCustomActions?.(table)
    },
    renderBottomToolbar:
      paginationAPIType === 'cursor' ||
      (paginationType === 'page' && pagePaginationMode === 'legacy')
        ? renderBottomToolbar
        : undefined,
    renderToolbarInternalActions: ({table}) => {
      const isRowSelected =
        table.getIsAllRowsSelected() || table.getIsSomeRowsSelected()
      const color = isRowSelected ? 'background.paper' : 'default'

      return (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            color: color,
          }}
        >
          {isRowSelected ? (
            toolbarSelectActions?.(table)
          ) : (
            <>
              {toolbarActions?.(table)}
              {enableInternalShowHideColumnsButton && (
                <MRT_ShowHideColumnsButton table={table} />
              )}
            </>
          )}
        </Box>
      )
    },
    muiTopToolbarProps: {
      sx: {
        borderTopRightRadius: 8,
        borderTopLeftRadius: 8,
      },
    },
    muiBottomToolbarProps: {
      sx: {
        borderBottomLeftRadius: 8,
        borderBottomRightRadius: 8,
        boxShadow: 0,
      },
    },
    renderRowActions:
      (rowActions || rowContextMenuItems) &&
      (({row}) => (
        <>
          {rowActions?.(row.original)}
          {rowContextMenuItems && (
            <RowContextMenu>{rowContextMenuItems(row.original)}</RowContextMenu>
          )}
        </>
      )),
    muiTableBodyCellProps: bodyCellProps,
    muiTableHeadCellProps: headCellProps,
    muiTableBodyRowProps: ({row}) => {
      const disabled = isDisabledRow(row.original)
      const link = !disabled ? getRowLink?.(row.original) : undefined
      const navHandlers = link ? buildRowNavigation(link) : undefined
      const clickable = !disabled && !!(link || onRowClick)
      const hasTooltip = !!getRowTooltip?.(row.original)
      const showTooltip = (event: React.MouseEvent<HTMLTableRowElement>) =>
        rowTooltip.current?.show(event.currentTarget, row.original)
      const hoverHandler =
        (onRowHover && !disabled) || hasTooltip
          ? (event: React.MouseEvent<HTMLTableRowElement>) => {
              if (!disabled) onRowHover?.(row.original)
              if (hasTooltip) showTooltip(event)
            }
          : undefined
      const hoverEndHandler =
        (onRowHoverEnd && !disabled) || hasTooltip
          ? () => {
              if (!disabled) onRowHoverEnd?.(row.original)
              if (hasTooltip) rowTooltip.current?.hide()
            }
          : undefined
      const focusHandler =
        onRowFocus && !disabled ? () => onRowFocus(row.original) : undefined
      const blurHandler =
        onRowBlur && !disabled
          ? (event: React.FocusEvent<HTMLTableRowElement>) => {
              if (
                !event.relatedTarget ||
                !event.currentTarget.contains(event.relatedTarget)
              ) {
                onRowBlur(row.original)
              }
            }
          : undefined
      const onRowClickKeyDown =
        onRowClick && !disabled
          ? (event: React.KeyboardEvent) => {
              if (
                event.target !== event.currentTarget ||
                (event.key !== 'Enter' && event.key !== ' ')
              ) {
                return
              }
              event.preventDefault()
              onRowClick(row.original)
            }
          : undefined
      return {
        ...(navHandlers ??
          (onRowClick && !disabled
            ? {
                onClick: (event: React.MouseEvent) => {
                  if (isInteractiveRowChild(event)) return
                  onRowClick(row.original)
                },
              }
            : {})),
        onKeyDown: navHandlers?.onKeyDown ?? onRowClickKeyDown,
        onMouseEnter: hoverHandler,
        onMouseLeave: hoverEndHandler,
        onFocus: focusHandler,
        onBlur: blurHandler,
        ...(clickable
          ? {
              tabIndex: 0,
              ...(link && getRowLinkLabel
                ? {'aria-label': getRowLinkLabel(row.original)}
                : {}),
            }
          : {}),
        className: rowClassName(disabled, clickable),
      }
    },
    muiTableHeadRowProps: headRowProps,
  })

  // The app theme removes icon buttons from the tab order by default. Table
  // icon buttons are row and table actions, so keep them reachable by keyboard.
  const tableTheme = useMemo(
    () =>
      createTheme(theme, {
        components: {
          MuiIconButton: {
            defaultProps: {tabIndex: 0},
          },
        },
      }),
    [theme],
  )

  useEffect(() => {
    if (onSelectedChange && rowSelection) {
      if (table.getIsAllRowsSelected()) {
        onSelectedChange('all')
      } else {
        const selectedRows = table
          .getSelectedRowModel()
          .flatRows.map((row) => row.original)
        onSelectedChange(selectedRows)
      }
    }
  }, [table, rowSelection, onSelectedChange])

  return (
    <ThemeProvider theme={tableTheme}>
      <MaterialReactTable table={table} />
      {getRowTooltip && (
        <RowTooltip ref={rowTooltip} getTitle={getRowTooltipTitle} />
      )}
    </ThemeProvider>
  )
}
