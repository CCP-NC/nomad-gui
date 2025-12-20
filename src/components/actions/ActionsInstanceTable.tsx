import {Link} from '@mui/material'
import {Link as RouterLink} from '@tanstack/react-router'
import {
  MRT_TableState,
  MaterialReactTable,
  useMaterialReactTable,
} from 'material-react-table'
import {useMemo} from 'react'

import {ColumnDef} from '../../components/table/ControlledDataTable'
import {ActionSummaryResponse} from '../../hooks/useActions'
import ProcessStatus from '../misc/ProcessStatus'
import {getDefaultMRTOptions} from '../table/tableOptions'
import Datetime from '../values/primitives/Datetime'

export type ActionsInstanceTableProps = {
  actions: ActionSummaryResponse[]
}

const defaultPageSize = 15
const defaultMRTOptions = getDefaultMRTOptions<ActionSummaryResponse>()

export function ActionsInstanceTable({actions}: ActionsInstanceTableProps) {
  const columns = useMemo<ColumnDef<ActionSummaryResponse>[]>(
    () => [
      {
        accessorKey: 'action_instance_id',
        header: 'Action Instance ID',
        grow: true,
        Cell: ({row}) => (
          <Link
            component={RouterLink}
            to={`/actions/${row.original.action_instance_id}`}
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
        enableSorting: true,
        size: 190,
        Cell: ({cell}) => (
          <Datetime value={cell.getValue<string>()} variant='datetime' />
        ),
      },
      {
        accessorKey: 'updated_at',
        header: 'Update Time',
        enableSorting: true,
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
    [],
  )

  const initialState = useMemo<Partial<MRT_TableState<ActionSummaryResponse>>>(
    () => ({
      columnPinning: {right: ['mrt-row-actions']},
      pagination: {pageIndex: 0, pageSize: defaultPageSize},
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
  })

  return <MaterialReactTable table={table} />
}

export default ActionsInstanceTable
