import {Box, Chip, Stack} from '@mui/material'
import {
  MRT_TableState,
  MaterialReactTable,
  createMRTColumnHelper,
  useMaterialReactTable,
} from 'material-react-table'
import {useMemo} from 'react'

import {PinnedDashboardProps} from '../../components/dashboards/PinnedDashboard'
import {getDefaultMRTOptions} from '../../components/table/tableOptions'
import DisplayString from '../../components/values/utils/DisplayString'
import {DashboardInfo} from '../../hooks/useDashboards'
import {
  DashboardOpenInNewTabAction,
  DashboardPinAction,
  DashboardViewAction,
} from './DashboardActions'

export type DashboardsTableProps = {
  dashboards: DashboardInfo[]
  pinnedDashboardIds: string[]
  togglePinnedDashboard: (dashboard: PinnedDashboardProps) => void
}

const defaultPageSize = 15
const defaultMRTOptions = getDefaultMRTOptions<DashboardInfo>()

export function DashboardsTable({
  dashboards,
  pinnedDashboardIds,
  togglePinnedDashboard,
}: DashboardsTableProps) {
  const columnHelper = useMemo(() => createMRTColumnHelper<DashboardInfo>(), [])
  const columns = useMemo(
    () => [
      columnHelper.accessor('name', {
        header: 'Label',
        Cell: ({renderedCellValue}) => (
          <DisplayString>{renderedCellValue as string}</DisplayString>
        ),
      }),
      columnHelper.accessor('description', {
        header: 'Description',
        Cell: ({renderedCellValue}) => (
          <DisplayString>{renderedCellValue as string}</DisplayString>
        ),
      }),
      columnHelper.accessor((row) => row.launch_modes.join(', '), {
        id: 'launch_modes',
        header: 'Launch modes',
        Cell: ({row}) => (
          <Stack direction='row' spacing={0.5} flexWrap='wrap'>
            {row.original.launch_modes.map((mode) => (
              <Chip key={mode} size='small' label={mode} />
            ))}
          </Stack>
        ),
      }),
      columnHelper.accessor('plugin_package', {
        header: 'Plugin package',
      }),
    ],
    [columnHelper],
  )

  const initialState = useMemo<Partial<MRT_TableState<DashboardInfo>>>(
    () => ({
      columnPinning: {right: ['mrt-row-actions']},
      pagination: {pageIndex: 0, pageSize: defaultPageSize},
      density: 'compact',
      sorting: [{id: 'name', desc: false}],
      showGlobalFilter: true,
    }),
    [],
  )

  const table = useMaterialReactTable({
    ...defaultMRTOptions,
    columns,
    data: dashboards,
    initialState,
    getRowId: (row) => row.id!,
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
      const isPinned = pinnedDashboardIds.includes(row.original.id!)
      return (
        <Box sx={{justifyContent: 'center'}}>
          <DashboardOpenInNewTabAction dashboard={row.original} />
          <DashboardViewAction dashboard={row.original} />
          <DashboardPinAction
            pinned={isPinned}
            onPin={() =>
              togglePinnedDashboard({
                id: row.original.id!,
                title: row.original.name || row.original.id!,
                path: `/dashboards/${row.original.id_url_safe!}`,
                icon: row.original.icon,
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
  })

  return <MaterialReactTable table={table} />
}

export default DashboardsTable
