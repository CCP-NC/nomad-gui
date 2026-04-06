import {Box} from '@mui/material'
import {useNavigate} from '@tanstack/react-router'
import {
  MRT_TableState,
  MaterialReactTable,
  createMRTColumnHelper,
  useMaterialReactTable,
} from 'material-react-table'
import {useMemo} from 'react'

import {PinnedAppProps} from '../../components/apps/PinnedApp'
import {getDefaultMRTOptions} from '../../components/table/tableOptions'
import {AppModel} from '../../hooks/useApp'
import {AppConfigAction, AppPinAction, AppReadmeAction} from './AppActions'

export type AppsTableProps = {
  apps: AppModel[]
  pinnedAppIds: string[]
  togglePinnedApp: (app: PinnedAppProps) => void
}

const defaultPageSize = 15
const defaultMRTOptions = getDefaultMRTOptions<AppModel>()

export function AppsTable({
  apps,
  pinnedAppIds,
  togglePinnedApp,
}: AppsTableProps) {
  const navigate = useNavigate()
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
      showGlobalFilter: true,
    }),
    [],
  )

  const table = useMaterialReactTable({
    ...defaultMRTOptions,
    columns,
    data: apps,
    initialState,
    getRowId: (row) => row.id,
    enableRowActions: true,
    displayColumnDefOptions: {
      'mrt-row-actions': {
        header: '',
        grow: 0,
        size: 110,
        minSize: undefined,
        maxSize: undefined,
      },
    },
    renderRowActions: ({row}) => {
      const isPinned = pinnedAppIds.includes(row.original.id)
      return (
        <Box sx={{justifyContent: 'center'}}>
          <AppConfigAction app={row.original} />
          <AppReadmeAction app={row.original} />
          <AppPinAction
            pinned={isPinned}
            onPin={() =>
              togglePinnedApp({
                id: row.original.id,
                title: row.original.label,
                path: `/apps/${row.original.path}`,
              })
            }
          />
        </Box>
      )
    },
    muiTableBodyCellProps: ({column}) => ({
      onClick: ['mrt-row-actions'].includes(column.id)
        ? (e: React.MouseEvent) => e.stopPropagation()
        : undefined,
      sx: {
        cursor: ['mrt-row-actions'].includes(column.id) ? 'default' : undefined,
      },
    }),
    muiTableBodyRowProps: ({row}) => ({
      onClick: () => {
        navigate({to: row.original.path})
      },
      sx: {
        cursor: 'pointer',
      },
    }),
  })

  return <MaterialReactTable table={table} />
}

export default AppsTable
