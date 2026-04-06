import {Box} from '@mui/material'
import {
  MRT_TableState,
  MaterialReactTable,
  createMRTColumnHelper,
  useMaterialReactTable,
} from 'material-react-table'
import React, {useMemo} from 'react'

import {getLogoUrl} from '../../assets/utils'
import {Tool} from '../../hooks/useNorthTools'
import {AssessmentIcon as DefaultIcon} from '../misc/icons'
import {getDefaultMRTOptions} from '../table/tableOptions'
import {PinnedNORTHToolProps} from './PinnedNORTHTool'
import {
  ToolDescriptionAction,
  ToolLaunchStopAction,
  ToolOpenAction,
  ToolPinAction,
} from './ToolActions'

export type ToolsTableProps = {
  tools: Tool[]
  pinnedToolIds: string[]
  togglePinnedTool: (item: PinnedNORTHToolProps) => void
}

const defaultPageSize = 15
const defaultMRTOptions = getDefaultMRTOptions<Tool>()

function ToolRowActions({
  tool,
  pinned,
  onTogglePin,
}: {
  tool: Tool
  pinned: boolean
  onTogglePin: () => void
}) {
  return (
    <Box sx={{justifyContent: 'center'}}>
      <ToolDescriptionAction tool={tool} />
      <ToolOpenAction toolName={tool.name} />
      <ToolLaunchStopAction toolName={tool.name} />
      <ToolPinAction pinned={pinned} onPin={onTogglePin} />
    </Box>
  )
}

export function ToolsTable({
  tools,
  pinnedToolIds,
  togglePinnedTool,
}: ToolsTableProps) {
  const columnHelper = useMemo(() => createMRTColumnHelper<Tool>(), [])
  const columns = useMemo(
    () => [
      columnHelper.accessor((row) => row.title || row.name, {
        id: 'title',
        header: 'Tool Name',
        size: 50,
        Cell: ({row}) => {
          const icon = row.original.icon
          const title = row.original.title || row.original.name

          return (
            <Box sx={{display: 'flex', alignItems: 'center', gap: 1}}>
              {icon ? (
                <Box
                  component='img'
                  src={getLogoUrl(icon)}
                  alt='Tool Icon'
                  sx={{height: 20, width: 20, objectFit: 'contain'}}
                />
              ) : (
                <Box
                  sx={{
                    height: 20,
                    width: 20,
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  <DefaultIcon sx={{fontSize: 20}} />
                </Box>
              )}
              {title}
            </Box>
          )
        },
      }),
      columnHelper.accessor('state', {header: 'State', size: 50}),
      columnHelper.accessor('short_description', {header: 'Description'}),
    ],
    [columnHelper],
  )

  const initialState = useMemo<Partial<MRT_TableState<Tool>>>(
    () => ({
      columnPinning: {right: ['mrt-row-actions']},
      pagination: {pageIndex: 0, pageSize: defaultPageSize},
      density: 'compact',
      sorting: [{id: 'title', desc: false}],
      showGlobalFilter: true,
    }),
    [],
  )

  const table = useMaterialReactTable({
    ...defaultMRTOptions,
    columns,
    data: tools,
    initialState,
    getRowId: (row) => row.name,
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
      const isPinned = pinnedToolIds.includes(row.original.name)
      return (
        <ToolRowActions
          tool={row.original}
          pinned={isPinned}
          onTogglePin={() =>
            togglePinnedTool({
              id: row.original.name,
              title: row.original.title || row.original.name,
            })
          }
        />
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

export default ToolsTable
