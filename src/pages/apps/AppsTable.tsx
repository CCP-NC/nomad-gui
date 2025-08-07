import {Box} from '@mui/material'
import {RowPinningState, Updater} from '@tanstack/react-table'
import {
  MRT_TableState,
  MaterialReactTable,
  createMRTColumnHelper,
  useMaterialReactTable,
} from 'material-react-table'
import {useMemo} from 'react'

import useRoute from '../../components/routing/useRoute'
import {getDefaultMRTOptions} from '../../components/table/tableOptions'
import {AppModel} from '../../hooks/useApp'
import {AppConfigAction, AppReadmeAction} from './AppActions'

export type AppsTableProps = {
  apps: AppModel[]
  pinnedAppIds: string[]
  togglePinnedApp: (id: string) => void
  globalFilter?: string
}

const defaultPageSize = 15
const defaultMRTOptions = getDefaultMRTOptions<AppModel>()

export function AppsTable({
  apps,
  pinnedAppIds,
  togglePinnedApp,
  globalFilter,
}: AppsTableProps) {
  const {navigate} = useRoute()

  const columnHelper = useMemo(() => createMRTColumnHelper<AppModel>(), [])
  const columns = useMemo(
    () => [
      columnHelper.accessor('label', {header: 'Label'}),
      columnHelper.accessor('category', {header: 'Category', size: 100}),
      columnHelper.accessor('description', {header: 'Description'}),
    ],
    [columnHelper],
  )

  const initialState = useMemo<Partial<MRT_TableState<AppModel>>>(
    () => ({
      columnPinning: {right: ['mrt-row-actions']},
      pagination: {pageIndex: 0, pageSize: defaultPageSize},
      density: 'compact',
      sorting: [{id: 'category', desc: false}],
    }),
    [],
  )

  const handleRowPinningChange = (updater: Updater<RowPinningState>) => {
    if (typeof updater !== 'function') return

    const oldIds = pinnedAppIds
    const oldState = {top: oldIds, bottom: []}
    const newState = updater(oldState)
    const newIds = newState.top || []

    const toToggle = [
      ...newIds.filter((id) => !oldIds.includes(id)),
      ...oldIds.filter((id) => !newIds.includes(id)),
    ]
    toToggle.forEach((id) => togglePinnedApp?.(id))
  }

  const state = useMemo<Partial<MRT_TableState<AppModel>>>(
    () => ({
      rowPinning: {
        top: pinnedAppIds.filter((id) => apps.some((app) => app.id === id)),
      },
      globalFilter: globalFilter,
    }),
    [pinnedAppIds, apps, globalFilter],
  )

  const table = useMaterialReactTable({
    ...defaultMRTOptions,
    columns,
    data: apps,
    initialState,
    state,
    getRowId: (row) => row.id,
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
          <AppConfigAction app={row.original} />
          <AppReadmeAction app={row.original} />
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
    muiTableBodyRowProps: ({row}) => ({
      onClick: () => {
        navigate({path: row.original.path})
      },
      sx: {
        cursor: 'pointer',
      },
    }),
  })

  return <MaterialReactTable table={table} />
}

export default AppsTable
