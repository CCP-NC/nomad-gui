import {Button, Tooltip} from '@mui/material'
import {useSuspenseQuery} from '@tanstack/react-query'
import {useParams} from '@tanstack/react-router'
import {
  MRT_TableState,
  MaterialReactTable,
  createMRTColumnHelper,
  useMaterialReactTable,
} from 'material-react-table'
import {useMemo, useState} from 'react'

import JsonViewer from '../../components/fileviewer/JsonViewer'
import SearchField from '../../components/misc/SearchField'
import {DownloadIcon} from '../../components/misc/icons'
import {PageTitle} from '../../components/page/Page'
import {TableActions} from '../../components/table/TableActions'
import {getDefaultMRTOptions} from '../../components/table/tableOptions'
import useApi from '../../hooks/useApi'
import {getEntryLogsQuery} from '../../queries/queries'

// Logs don't have an official model, so we handle columns dynamically
// but still assume that level, event, and timestamp are present
export type ProcessingLog = Record<string, string | number | boolean | null>

type LogProps = {
  data: ProcessingLog[]
  globalFilter: string
}

const logLevelsColors = {
  DEBUG: '#4caf50', // green
  INFO: '#2196f3', // blue
  WARNING: '#ff9800', // orange
  ERROR: '#f44336', // red
  CRITICAL: '#d32f2f', // dark red
}
const defaultPageSize = 15

const defaultMRTOptions = getDefaultMRTOptions<ProcessingLog>()

function LogTable(props: LogProps) {
  const {data, globalFilter} = props

  const keys = useMemo<string[]>(
    () => [...new Set(data.flatMap((item) => Object.keys(item)).sort())],
    [data],
  )

  const columnHelper = useMemo(() => createMRTColumnHelper<ProcessingLog>(), [])

  const columns = useMemo(
    () => [
      columnHelper.accessor('level', {
        header: 'Level',
        filterVariant: 'multi-select',
        filterSelectOptions: Object.keys(logLevelsColors),
        size: 110,
        grow: false,
        Cell: ({cell}) => {
          const level = cell.getValue() as keyof typeof logLevelsColors
          const color = logLevelsColors[level] || '#999999'

          return (
            <div style={{display: 'flex', alignItems: 'center'}}>
              <div
                style={{
                  width: '10px',
                  height: '10px',
                  borderRadius: '50%',
                  backgroundColor: color,
                  marginRight: '8px',
                }}
              />
              {level}
            </div>
          )
        },
      }),
      columnHelper.accessor('event', {
        header: 'Event',
        grow: true,
      }),
      columnHelper.accessor('timestamp', {
        header: 'Timestamp',
        sortingFn: 'datetime',
        grow: false,
      }),
      ...keys
        .filter((key) => !['level', 'event', 'timestamp'].includes(key))
        .map((key) =>
          columnHelper.accessor(key, {
            header: key[0].toUpperCase() + key.slice(1).replace(/_/g, ' '),
            grow: false,
          }),
        ),
    ],
    [keys, columnHelper],
  )

  const initialState = useMemo<Partial<MRT_TableState<ProcessingLog>>>(
    () => ({
      columnVisibility: {
        ...Object.fromEntries(keys.map((key) => [key, false])),
        level: true,
        event: true,
        timestamp: true,
      },
      pagination: {pageIndex: 0, pageSize: defaultPageSize},
      density: 'compact',
      sorting: [{id: 'timestamp', desc: false}],
      showGlobalFilter: false,
    }),
    [keys],
  )

  const table = useMaterialReactTable({
    ...defaultMRTOptions,
    columns,
    data,
    initialState,
    state: {
      globalFilter,
    },
    enableRowNumbers: true,
    renderDetailPanel: ({row}) => (
      <JsonViewer value={row.original} hasDefaultValueTypes={false} />
    ),
  })

  return <MaterialReactTable table={table} />
}

function DownloadLogsButton(props: {data: ProcessingLog[]}) {
  const data = props.data

  const handleDownload = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'processing_logs.json'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return (
    <Tooltip title='Download logs (JSON)'>
      <Button variant='outlined' onClick={handleDownload}>
        <DownloadIcon />
      </Button>
    </Tooltip>
  )
}

export default function EntryLogs() {
  const api = useApi()
  const {entryId} = useParams({strict: false})
  const {data} = useSuspenseQuery(getEntryLogsQuery(api!, entryId!))
  const [globalFilter, setGlobalFilter] = useState('')

  // TODO: Why is the data possibly undefined here?
  if (!data) return null

  return (
    <>
      <TableActions
        title={<PageTitle title='Entry logs' sx={{mt: 0, mb: 0}} />}
        secondaryActions={<DownloadLogsButton data={data} />}
        search={
          <SearchField
            placeholder='Search logs'
            value={globalFilter}
            onChange={(event) => setGlobalFilter(event.target.value)}
            onClear={() => setGlobalFilter('')}
          />
        }
      />
      <LogTable data={data} globalFilter={globalFilter} />
    </>
  )
}
