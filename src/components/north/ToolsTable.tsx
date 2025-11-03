import {Box, CircularProgress, IconButton, Tooltip} from '@mui/material'
import {RowPinningState, Updater} from '@tanstack/react-table'
import {
  MRT_TableState,
  MaterialReactTable,
  createMRTColumnHelper,
  useMaterialReactTable,
} from 'material-react-table'
import React, {useCallback, useMemo} from 'react'

import {getLogoUrl} from '../../assets/utils'
import {Tool, useNorthTools} from '../../hooks/useNorthTools'
import {
  AssessmentIcon as DefaultIcon,
  LaunchIcon,
  PlayArrowIcon,
  StopIcon,
} from '../misc/icons'
import {getDefaultMRTOptions} from '../table/tableOptions'
import {ToolDescriptionAction} from './ToolActions'

export type ToolsTableProps = {
  tools: Tool[]
  pinnedToolIds: string[]
  togglePinnedTool: (id: string) => void
  globalFilter?: string
}

const defaultPageSize = 15
const defaultMRTOptions = getDefaultMRTOptions<Tool>()

function ToolRowActions({tool}: {tool: Tool}) {
  const {launchTool, stopTool, toolStates, openTool} = useNorthTools()
  const state = toolStates[tool.name]?.state

  const handleLaunch = async () => {
    await launchTool(tool.name)
  }

  const handleStop = async () => {
    await stopTool(tool.name)
  }

  const handleOpen = useCallback(async () => {
    openTool(tool.name)
  }, [tool, openTool])

  return (
    <>
      <ToolDescriptionAction tool={tool} />
      <IconButton
        color='primary'
        size='small'
        disabled={state !== 'running'}
        onClick={handleOpen}
      >
        <LaunchIcon />
      </IconButton>
      <Box sx={{display: 'flex', alignItems: 'center'}}>
        {state == 'stopped' && (
          <Tooltip title='Launch Tool'>
            <IconButton color='primary' size='small' onClick={handleLaunch}>
              <PlayArrowIcon fontSize='small' />
            </IconButton>
          </Tooltip>
        )}
        {state == 'running' && (
          <Tooltip title='Stop Tool'>
            <IconButton color='error' size='small' onClick={handleStop}>
              <StopIcon fontSize='small' />
            </IconButton>
          </Tooltip>
        )}
        {(state === 'starting' || state === 'stopping') && (
          <IconButton size='small'>
            <CircularProgress size={20} />
          </IconButton>
        )}
      </Box>
    </>
  )
}

export function ToolsTable({
  tools,
  pinnedToolIds,
  togglePinnedTool,
  globalFilter,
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
    }),
    [],
  )

  const handleRowPinningChange = (updater: Updater<RowPinningState>) => {
    if (typeof updater !== 'function') return

    const oldIds = pinnedToolIds
    const oldState = {top: oldIds, bottom: []}
    const newState = updater(oldState)
    const newIds = newState.top || []

    const toToggle = [
      ...newIds.filter((id) => !oldIds.includes(id)),
      ...oldIds.filter((id) => !newIds.includes(id)),
    ]
    toToggle.forEach((id) => togglePinnedTool?.(id))
  }

  const state = useMemo<Partial<MRT_TableState<Tool>>>(
    () => ({
      rowPinning: {
        top: pinnedToolIds.filter((id) => tools.some((t) => t.name === id)),
      },
      globalFilter: globalFilter,
    }),
    [pinnedToolIds, tools, globalFilter],
  )

  const table = useMaterialReactTable({
    ...defaultMRTOptions,
    columns,
    data: tools,
    initialState,
    state,
    getRowId: (row) => row.name,
    onRowPinningChange: handleRowPinningChange,
    enableRowActions: true,
    enableRowPinning: true,
    rowPinningDisplayMode: 'top',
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
      return <ToolRowActions tool={row.original} />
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

export default ToolsTable
