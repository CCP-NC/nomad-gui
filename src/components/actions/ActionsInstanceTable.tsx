import {Box, Button, CircularProgress, Link, Typography} from '@mui/material'
import {
  MRT_TableState,
  MaterialReactTable,
  useMaterialReactTable,
} from 'material-react-table'
import {MouseEvent, useCallback, useMemo} from 'react'

import {ColumnDef} from '../../components/table/ControlledDataTable'
import {ActionSummaryResponse} from '../../hooks/useActions'
import ProcessStatus from '../misc/ProcessStatus'
import {getDefaultMRTOptions} from '../table/tableOptions'
import Datetime from '../values/primitives/Datetime'

export type ActionsInstanceTableProps = {
  actions: ActionSummaryResponse[]
  /** Total number of actions across all pages (for MRT row count). */
  total: number
  /** Callback to fetch the next page of data. */
  fetchNextPage: () => void
  /** Whether there are more pages remaining. */
  hasNextPage: boolean
  /** Whether the next page is currently being fetched. */
  isFetchingNextPage: boolean
  onSelectActionInstance?: (instanceId: string) => void
  selectedActionInstanceId?: string
}

const defaultMRTOptions = getDefaultMRTOptions<ActionSummaryResponse>()

export function ActionsInstanceTable({
  actions,
  total,
  fetchNextPage,
  hasNextPage,
  isFetchingNextPage,
  onSelectActionInstance,
  selectedActionInstanceId,
}: ActionsInstanceTableProps) {
  const handleSelectActionInstance = useCallback(
    (instanceId: string) => {
      onSelectActionInstance?.(instanceId)
    },
    [onSelectActionInstance],
  )

  const columns = useMemo<ColumnDef<ActionSummaryResponse>[]>(
    () => [
      {
        accessorKey: 'action_instance_id',
        header: 'Action Instance ID',
        grow: true,
        Cell: ({row}) => (
          <Link
            component='button'
            underline='always'
            onClick={(event: MouseEvent<HTMLAnchorElement>) => {
              event.preventDefault()
              event.stopPropagation()
              handleSelectActionInstance(row.original.action_instance_id)
            }}
            sx={{
              background: 'none',
              border: 0,
              p: 0,
              color: 'primary.main',
              cursor: 'pointer',
              textAlign: 'left',
              font: 'inherit',
            }}
          >
            {row.original.action_instance_id}
          </Link>
        ),
      },

      {
        accessorKey: 'action_id',
        header: 'Action ID',
      },
      {
        accessorKey: 'upload_id',
        header: 'Project ID',
      },
      {
        accessorKey: 'created_at',
        header: 'Create Time',
        size: 190,
        Cell: ({cell}) => (
          <Datetime value={cell.getValue<string>()} variant='datetime' />
        ),
      },
      {
        accessorKey: 'updated_at',
        header: 'Update Time',
        size: 190,
        Cell: ({cell}) => (
          <Datetime value={cell.getValue<string>()} variant='datetime' />
        ),
      },
      {
        accessorKey: 'process_status',
        header: 'Status',
        size: 150,
        center: true,
        Cell: ({row}) => (
          <ProcessStatus
            entity={{process_status: row.original.status}}
            variant='icon'
          />
        ),
      },
    ],
    [handleSelectActionInstance],
  )

  const initialState = useMemo<Partial<MRT_TableState<ActionSummaryResponse>>>(
    () => ({
      columnPinning: {right: ['mrt-row-actions']},
      density: 'compact',
    }),
    [],
  )

  const table = useMaterialReactTable({
    ...defaultMRTOptions,
    columns,
    data: actions,
    initialState,
    getRowId: (row) => row.action_instance_id,
    enableSorting: false,
    enablePagination: false,
    state: {
      isLoading: isFetchingNextPage,
    },
    renderBottomToolbarCustomActions: () => (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          width: '100%',
          minHeight: 44,
          px: 1,
          py: 0.25,
          gap: 1,
        }}
      >
        <Typography variant='body1' color='text.primary'>
          {actions.length} of {total}
        </Typography>
        <Box sx={{display: 'flex', alignItems: 'center', gap: 1}}>
          {isFetchingNextPage ? <CircularProgress size={18} /> : null}
          <Button
            variant='outlined'
            size='medium'
            onClick={() => void fetchNextPage()}
            disabled={isFetchingNextPage || !hasNextPage}
            sx={{minHeight: 42, px: 2.5}}
          >
            Load more
          </Button>
        </Box>
      </Box>
    ),

    muiTableBodyRowProps: ({row}) => ({
      onClick: () => {
        handleSelectActionInstance(row.original.action_instance_id)
      },
      sx: {
        cursor: 'pointer',
        ...(selectedActionInstanceId === row.original.action_instance_id && {
          backgroundColor: 'action.hover',
          '& td': {
            borderBottomColor: 'divider',
          },
        }),
      },
    }),
  })

  return <MaterialReactTable table={table} />
}

export default ActionsInstanceTable
