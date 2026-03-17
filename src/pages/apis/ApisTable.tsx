import {Box} from '@mui/material'
import {RowPinningState, Updater} from '@tanstack/react-table'
import {
  MRT_TableState,
  MaterialReactTable,
  createMRTColumnHelper,
  useMaterialReactTable,
} from 'material-react-table'
import {useMemo} from 'react'

import {getDefaultMRTOptions} from '../../components/table/tableOptions'
import {ApiOpenInNewTabAction, ApiViewAction} from './ApiActions'
import { APIEntryPoint } from '../../models/configModels'

export type ApisTableProps = {
  apis: APIEntryPoint[]
  pinnedApiIds: string[]
  togglePinnedApi: (id: string) => void
}

const defaultPageSize = 15
const defaultMRTOptions = getDefaultMRTOptions<APIEntryPoint>()

export function APIsTable({
  apis,
  pinnedApiIds,
  togglePinnedApi,
}: ApisTableProps) {
  const columnHelper = useMemo(() => createMRTColumnHelper<APIEntryPoint>(), [])
  const columns = useMemo(
    () => [
      columnHelper.accessor('name', {header: 'Label'}),
      columnHelper.accessor('description', {header: 'Description'}),
    ],
    [columnHelper],
  )

  const initialState = useMemo<Partial<MRT_TableState<APIEntryPoint>>>(
    () => ({
      columnPinning: {right: ['mrt-row-actions']},
      pagination: {pageIndex: 0, pageSize: defaultPageSize},
      density: 'compact',
      sorting: [{id: 'category', desc: false}],
      showGlobalFilter: true,
    }),
    [],
  )

  const handleRowPinningChange = (updater: Updater<RowPinningState>) => {
    if (typeof updater !== 'function') return

    const oldIds = pinnedApiIds
    const oldState = {top: oldIds, bottom: []}
    const newState = updater(oldState)
    const newIds = newState.top || []

    const toToggle = [
      ...newIds.filter((id) => !oldIds.includes(id)),
      ...oldIds.filter((id) => !newIds.includes(id)),
    ]
    toToggle.forEach((id) => togglePinnedApi?.(id))
  }

  const state = useMemo<Partial<MRT_TableState<APIEntryPoint>>>(
    () => ({
      rowPinning: {
        top: pinnedApiIds.filter((id) => apis.some((api) => api.id === id)),
      },
    }),
    [pinnedApiIds, apis],
  )

  const table = useMaterialReactTable({
    ...defaultMRTOptions,
    columns,
    data: apis,
    initialState,
    state,
    getRowId: (row) => row.id!,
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
    renderRowActions: ({row}) => {
      return (
        <Box sx={{justifyContent: 'center'}}>
          <ApiOpenInNewTabAction api={row.original} />
          <ApiViewAction api={row.original} />
        </Box>
      )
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
  })

  return <MaterialReactTable table={table} />
}

export default APIsTable
