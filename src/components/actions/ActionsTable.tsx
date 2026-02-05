import {RowPinningState, Updater} from '@tanstack/react-table'
import {
  MRT_TableState,
  MaterialReactTable,
  createMRTColumnHelper,
  useMaterialReactTable,
} from 'material-react-table'
import {useMemo} from 'react'

import {type ActionSchema} from '../../hooks/useActions'
import {getDefaultMRTOptions} from '../table/tableOptions'

export type ActionTableProps = {
  schemas: Array<ActionSchema>
  pinnedActionIds?: string[]
  togglePinnedAction?: (id: string) => void
  globalFilter?: string
  onSelect?: (schema: ActionSchema) => void
}

function ActionsTable({
  schemas,
  pinnedActionIds,
  togglePinnedAction,
  globalFilter,
  onSelect,
}: ActionTableProps) {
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

  const initialState = useMemo<Partial<MRT_TableState<ActionSchema>>>(
    () => ({
      columnPinning: {right: ['mrt-row-actions']},
      pagination: {pageIndex: 0, pageSize: 15},
      density: 'compact',
      sorting: [{id: 'category', desc: false}],
      showGlobalFilter: true,
    }),
    [],
  )

  const state = useMemo<Partial<MRT_TableState<ActionSchema>>>(
    () => ({
      rowPinning: {
        top: pinnedActionIds?.filter((id) =>
          schemas.some((t) => t.action_id === id),
        ),
      },
      globalFilter: globalFilter,
    }),
    [pinnedActionIds, schemas, globalFilter],
  )

  const handleRowPinningChange = (updater: Updater<RowPinningState>) => {
    if (typeof updater !== 'function') return

    const oldIds = pinnedActionIds || []
    const oldState = {top: oldIds, bottom: []}
    const newState = updater(oldState)
    const newIds = newState.top || []

    const toToggle = [
      ...newIds.filter((id) => !oldIds.includes(id)),
      ...oldIds.filter((id) => !newIds.includes(id)),
    ]
    toToggle.forEach((id) => togglePinnedAction?.(id))
  }

  const table = useMaterialReactTable({
    ...defaultMRTOptions,
    columns,
    data: schemas,
    initialState,
    state,
    getRowId: (row) => row.action_id,
    onRowPinningChange: handleRowPinningChange,
    enableRowActions: true,
    enableRowPinning: true,
    rowPinningDisplayMode: 'top',
    displayColumnDefOptions: {
      'mrt-row-actions': {
        header: '',
        grow: 0,
        size: 80,
        minSize: undefined,
        maxSize: undefined,
      },
    },
    muiTableBodyCellProps: ({column}) => ({
      onClick: ['mrt-row-pin', 'mrt-row-actions'].includes(column.id)
        ? (e: React.MouseEvent) => e.stopPropagation()
        : undefined,
      sx: {
        cursor: ['mrt-row-pin', 'mrt-row-actions'].includes(column.id)
          ? 'default'
          : undefined,
      },
    }),
    muiTableBodyRowProps: ({row}) => ({
      onClick: () => {
        onSelect?.(row.original)
      },
      sx: {
        cursor: 'pointer',
      },
    }),
  })

  return (
    <>
      <MaterialReactTable table={table} />
    </>
  )
}

export default ActionsTable
