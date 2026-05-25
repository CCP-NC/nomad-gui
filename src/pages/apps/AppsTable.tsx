import {Box, useMediaQuery, useTheme} from '@mui/material'
import {
  MRT_TableState,
  MaterialReactTable,
  createMRTColumnHelper,
  useMaterialReactTable,
} from 'material-react-table'
import {useMemo} from 'react'

import {PinnedAppProps} from '../../components/apps/PinnedApp'
import SearchField from '../../components/misc/SearchField'
import {PageActions} from '../../components/page/PageActions'
import {getDefaultMRTOptions} from '../../components/table/tableOptions'
import {useRowNavigation} from '../../components/table/useRowNavigation'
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
  const buildRowNavigation = useRowNavigation()
  const theme = useTheme()
  const isBelowLg = useMediaQuery(theme.breakpoints.down('lg'))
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

  const table = useMaterialReactTable({
    ...defaultMRTOptions,
    columns,
    data: apps,
    initialState,
    getRowId: (row) => row.id,
    enableRowActions: true,
    positionGlobalFilter: 'none',
    displayColumnDefOptions: {
      'mrt-row-actions': {
        header: '',
        grow: 0,
        size: 110,
        minSize: undefined,
        maxSize: undefined,
      },
    },
    renderTopToolbarCustomActions: ({table}) => {
      const globalFilter = (table.getState().globalFilter as string) ?? ''
      const searchField = (
        <SearchField
          placeholder='Search apps'
          value={globalFilter}
          onChange={(event) => table.setGlobalFilter(event.target.value)}
          onClear={() => table.setGlobalFilter('')}
          fullWidth={!isBelowLg ? false : undefined}
          sx={!isBelowLg ? {flexGrow: 1, maxWidth: 320} : undefined}
        />
      )
      return <PageActions disableMargin xs={{left: searchField}} />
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
      ...buildRowNavigation({to: row.original.path}),
      sx: {
        cursor: 'pointer',
      },
    }),
  })

  return <MaterialReactTable table={table} />
}

export default AppsTable
