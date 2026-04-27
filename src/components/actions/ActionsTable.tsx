import {IconButton, Tooltip, useMediaQuery, useTheme} from '@mui/material'
import {
  MRT_TableState,
  MaterialReactTable,
  createMRTColumnHelper,
  useMaterialReactTable,
} from 'material-react-table'
import {useMemo} from 'react'

import {type ActionSchema} from '../../hooks/useActions'
import SearchField from '../misc/SearchField'
import {PinIcon} from '../misc/icons'
import {PageActions} from '../page/PageActions'
import {getDefaultMRTOptions} from '../table/tableOptions'
import {useUserStorageEnabled} from '../userStorage/useUserStorage'

export type ActionTableProps = {
  schemas: Array<ActionSchema>
  pinnedActionIds?: string[]
  togglePinnedAction?: (id: string) => void
  globalFilter?: string
  onSelect?: (schema: ActionSchema) => void
  showGlobalFilter?: boolean
  enableTopToolbar?: boolean
}

function ActionsTable({
  schemas,
  pinnedActionIds,
  togglePinnedAction,
  globalFilter,
  onSelect,
  showGlobalFilter = true,
  enableTopToolbar = true,
}: ActionTableProps) {
  const storageEnabled = useUserStorageEnabled()
  const theme = useTheme()
  const isBelowLg = useMediaQuery(theme.breakpoints.down('lg'))
  const defaultMRTOptions = getDefaultMRTOptions<ActionSchema>()
  const columnHelper = useMemo(() => createMRTColumnHelper<ActionSchema>(), [])
  const columns = useMemo(
    () => [
      columnHelper.accessor('name', {header: 'Name'}),
      columnHelper.accessor('action_id', {header: 'Action ID'}),
      columnHelper.accessor('plugin_package', {header: 'Plugin Package'}),
      columnHelper.accessor('description', {header: 'Description'}),
      columnHelper.accessor('task_queue', {header: 'Task Queue'}),
    ],
    [columnHelper],
  )

  const orderedSchemas = useMemo(() => {
    if (!pinnedActionIds?.length) return schemas
    const pinnedOrder = new Map(pinnedActionIds.map((id, index) => [id, index]))
    return [...schemas].sort((left, right) => {
      const leftPinnedIndex = pinnedOrder.get(left.action_id)
      const rightPinnedIndex = pinnedOrder.get(right.action_id)
      const leftPinned = leftPinnedIndex !== undefined
      const rightPinned = rightPinnedIndex !== undefined
      if (leftPinned && rightPinned) {
        return leftPinnedIndex - rightPinnedIndex
      }
      if (leftPinned) return -1
      if (rightPinned) return 1
      return 0
    })
  }, [schemas, pinnedActionIds])

  const initialState: Partial<MRT_TableState<ActionSchema>> = {
    columnPinning: {right: ['mrt-row-actions']},
    pagination: {pageIndex: 0, pageSize: 15},
    density: 'compact',
    sorting: [{id: 'category', desc: false}],
  }

  const state: Partial<MRT_TableState<ActionSchema>> | undefined =
    globalFilter !== undefined ? {globalFilter} : undefined

  const table = useMaterialReactTable({
    ...defaultMRTOptions,
    columns,
    data: orderedSchemas,
    initialState,
    ...(state ? {state} : {}),
    getRowId: (row) => row.action_id,
    enableTopToolbar,
    enableRowActions: true,
    positionActionsColumn: 'last',
    positionGlobalFilter: 'none',
    renderTopToolbarCustomActions: showGlobalFilter
      ? ({table}) => {
          const currentFilter = (table.getState().globalFilter as string) ?? ''
          const searchField = (
            <SearchField
              placeholder='Search actions'
              value={currentFilter}
              onChange={(event) => table.setGlobalFilter(event.target.value)}
              onClear={() => table.setGlobalFilter('')}
              fullWidth={!isBelowLg ? false : undefined}
              sx={!isBelowLg ? {flexGrow: 1, maxWidth: 320} : undefined}
            />
          )
          return <PageActions disableMargin xs={{left: searchField}} />
        }
      : undefined,
    displayColumnDefOptions: {
      'mrt-row-actions': {
        header: '',
        grow: 0,
        size: 50,
        minSize: 50,
        maxSize: 50,
      },
    },
    renderRowActions: ({row}) => {
      const isPinned = !!pinnedActionIds?.includes(row.original.action_id)
      return (
        <Tooltip
          title={
            storageEnabled
              ? isPinned
                ? 'Unpin action'
                : 'Pin action'
              : 'Sign in to pin actions'
          }
        >
          <span>
            <IconButton
              size='small'
              aria-label='pin'
              disabled={!storageEnabled}
              color={isPinned ? 'primary' : 'default'}
              onClick={(e: React.MouseEvent) => {
                e.stopPropagation()
                togglePinnedAction?.(row.original.action_id)
              }}
            >
              <PinIcon />
            </IconButton>
          </span>
        </Tooltip>
      )
    },
    muiTableBodyCellProps: ({column, row}) => ({
      onClick:
        column.id === 'mrt-row-actions'
          ? (e: React.MouseEvent) => e.stopPropagation()
          : () => {
              onSelect?.(row.original)
            },
      sx: {
        cursor: column.id === 'mrt-row-actions' ? 'default' : undefined,
      },
    }),
    muiTableBodyRowProps: {
      sx: {
        cursor: 'pointer',
      },
    },
  })

  return (
    <>
      <MaterialReactTable table={table} />
    </>
  )
}

export default ActionsTable
