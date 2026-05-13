import {Box} from '@mui/material'
import {
  MRT_TableState,
  MaterialReactTable,
  createMRTColumnHelper,
  useMaterialReactTable,
} from 'material-react-table'
import {useMemo} from 'react'

import {PinnedApiProps} from '../../components/apis/PinnedApi'
import {getDefaultMRTOptions} from '../../components/table/tableOptions'
import {APIEntryPoint} from '../../models/configModels'
import {
  ApiDocumentationAction,
  ApiOpenInNewTabAction,
  ApiPinAction,
  ApiViewAction,
} from './ApiActions'

export type ApisTableProps = {
  apis: APIEntryPoint[]
  pinnedApiIds: string[]
  togglePinnedApi: (api: PinnedApiProps) => void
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
      columnHelper.accessor('name', {header: 'Label', size: 200, grow: false}),
      columnHelper.accessor('description', {header: 'Description', grow: true}),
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

  const table = useMaterialReactTable({
    ...defaultMRTOptions,
    columns,
    data: apis,
    initialState,
    getRowId: (row) => row.id!,
    enableRowActions: true,
    displayColumnDefOptions: {
      'mrt-row-actions': {
        header: '',
        grow: 0,
        size: 140,
        minSize: undefined,
        maxSize: undefined,
      },
    },
    renderRowActions: ({row}) => {
      const isPinned = pinnedApiIds.includes(row.original.id!)
      return (
        <Box sx={{justifyContent: 'center'}}>
          <ApiDocumentationAction api={row.original} />
          <ApiOpenInNewTabAction api={row.original} />
          <ApiViewAction api={row.original} />
          <ApiPinAction
            pinned={isPinned}
            onPin={() =>
              togglePinnedApi({
                id: row.original.id!,
                title: row.original.name || row.original.id!,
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

export default APIsTable
