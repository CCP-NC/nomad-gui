import {IconButton, Tooltip} from '@mui/material'
import {
  MRT_TableState,
  MaterialReactTable,
  createMRTColumnHelper,
  useMaterialReactTable,
} from 'material-react-table'
import {useMemo} from 'react'

import {type EntrySchema} from '../../hooks/useEntrySchemas'
import {PinIcon} from '../misc/icons'
import {PinnedSchemaProps} from '../schemas/PinnedSchema'
import {getDefaultMRTOptions} from '../table/tableOptions'

export type EntrySchemaTableProps = {
  schemas: Array<EntrySchema>
  pinnedSchemas?: PinnedSchemaProps[]
  togglePinnedSchema?: (schema: PinnedSchemaProps) => void
  onSelect?: (schema: EntrySchema) => void
  selectedSchemaId?: string
}

function EntrySchemaTable({
  schemas,
  pinnedSchemas,
  togglePinnedSchema,
  onSelect,
}: EntrySchemaTableProps) {
  const defaultMRTOptions = getDefaultMRTOptions<EntrySchema>()
  const columnHelper = useMemo(() => createMRTColumnHelper<EntrySchema>(), [])
  const columns = useMemo(
    () => [
      columnHelper.accessor('name', {header: 'Name', size: 100, grow: 3}),
      columnHelper.accessor('description', {header: 'Description', grow: 7}),
    ],
    [columnHelper],
  )

  const initialState = useMemo<Partial<MRT_TableState<EntrySchema>>>(
    () => ({
      columnPinning: {right: ['mrt-row-actions']},
      pagination: {pageIndex: 0, pageSize: 10},
      density: 'compact',
      sorting: [{id: 'name', desc: false}],
      showGlobalFilter: true,
    }),
    [],
  )

  const state = useMemo<Partial<MRT_TableState<EntrySchema>>>(() => ({}), [])

  const table = useMaterialReactTable({
    ...defaultMRTOptions,
    columns,
    data: schemas,
    initialState,
    state,
    getRowId: (row) => row.id,
    enableRowActions: true,
    positionActionsColumn: 'last',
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
      const isPinned = pinnedSchemas?.find((schema) => schema.id === row.id)
      return (
        <Tooltip title={isPinned ? 'Unpin schema' : 'Pin schema'}>
          <IconButton
            size='small'
            aria-label='pin'
            color={isPinned ? 'primary' : 'default'}
            onClick={(e: React.MouseEvent) => {
              e.stopPropagation()
              togglePinnedSchema?.({id: row.id, title: row.original.name})
            }}
          >
            <PinIcon />
          </IconButton>
        </Tooltip>
      )
    },
    muiTableBodyRowProps: ({row}) => ({
      onClick: () => {
        onSelect?.(row.original)
      },
      sx: {cursor: 'pointer'},
    }),
  })

  return <MaterialReactTable table={table} />
}

export default EntrySchemaTable
