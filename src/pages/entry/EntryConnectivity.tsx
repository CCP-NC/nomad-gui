import {Card, CardContent, Typography} from '@mui/material'
import {useQuery, useSuspenseQuery} from '@tanstack/react-query'
import {
  type MRT_ColumnDef,
  MRT_ShowHideColumnsButton,
  MaterialReactTable,
  createMRTColumnHelper,
  useMaterialReactTable,
} from 'material-react-table'
import {useMemo} from 'react'

import {getEntryReferencesOptions, getWorkflowOptions} from '../../api/queries'
import useApi from '../../api/useApi'
import {useArchiveProperty} from '../../components/archive/useArchive'
import {CardHeader} from '../../components/cards/CardHeader'
import {WorkflowView} from '../../components/editor/WorkflowViewer'
import {PageActions} from '../../components/page/PageActions'
import {PageContent} from '../../components/page/PageContent'
import TableText from '../../components/table/TableText'
import {getDefaultMRTOptions} from '../../components/table/tableOptions'
import {useRowNavigation} from '../../components/table/useRowNavigation'
import Datetime from '../../components/values/primitives/Datetime'
import {Archive} from '../../models/archive'
import useEntry from './EntryContext'
import {
  type ReferenceAuthor,
  formatReferenceAuthors,
  getIsEntityEntry,
  getReferencingTargetEntryIds,
} from './entryConnectivityHelpers'

export type ReferenceEntry = {
  entry_id: string
  entry_name?: string
  entry_type?: string
  mainfile?: string
  upload_id?: string
  upload_name?: string
  upload_create_time?: string
  entry_create_time?: string
  authors?: ReferenceAuthor[]
  lab_ids?: string[]
  activity_start_time?: string
  referenced: boolean
}

type ReferenceEntryResponseData = Omit<ReferenceEntry, 'referenced'> & {
  data?: {
    datetime?: string
  }
  results?: {
    eln?: {
      lab_ids?: string[]
    }
  }
}

export type EntryReferencesQueryResponse = {
  data: ReferenceEntryResponseData[]
}

type StringKey = {
  [K in keyof ReferenceEntry]-?: ReferenceEntry[K] extends string | undefined
    ? K
    : never
}[keyof ReferenceEntry]

const columnHelper = createMRTColumnHelper<ReferenceEntry>()

const textColumn = (key: StringKey, header: string, fallback = '-') =>
  columnHelper.accessor(key, {
    header,
    grow: 1,
    Cell: ({cell}) => <TableText value={cell.getValue<string>() || fallback} />,
  })

const datetimeColumn = (key: StringKey, header: string) =>
  columnHelper.accessor(key, {
    header,
    grow: 1,
    Cell: ({cell}) => (
      <Datetime value={cell.getValue<string>()} variant='datetime' />
    ),
  })

const referenceColumns = {
  entry_name: textColumn('entry_name', 'Name', 'unnamed'),
  entry_type: textColumn('entry_type', 'Entry Type'),
  activity_start_time: datetimeColumn(
    'activity_start_time',
    'Activity Start Time',
  ),
  entry_create_time: datetimeColumn('entry_create_time', 'Entry Creation Time'),
  upload_name: textColumn('upload_name', 'Upload Name'),
  upload_create_time: datetimeColumn('upload_create_time', 'Upload Time'),
  authors: columnHelper.accessor('authors', {
    header: 'Authors',
    grow: 1,
    enableSorting: false,
    Cell: ({row}) => (
      <TableText value={formatReferenceAuthors(row.original.authors) || '-'} />
    ),
  }),
  lab_ids: columnHelper.accessor('lab_ids', {
    header: 'IDs',
    grow: 1,
    Cell: ({cell}) => (
      <TableText value={cell.getValue<string[]>()?.join(', ') || '-'} />
    ),
  }),
  mainfile: textColumn('mainfile', 'Mainfile'),
  upload_id: textColumn('upload_id', 'Upload ID'),
}

type ColumnLayout = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  columns: MRT_ColumnDef<ReferenceEntry, any>[]
  hidden: (keyof typeof referenceColumns)[]
}

const defaultColumnLayout: ColumnLayout = {
  columns: [
    {...referenceColumns.entry_name, enableSorting: false},
    {...referenceColumns.entry_type, header: 'Type', enableSorting: false},
    referenceColumns.mainfile,
    referenceColumns.upload_id,
  ],
  hidden: ['upload_id'],
}

const entityColumnLayout: ColumnLayout = {
  columns: [
    referenceColumns.entry_name,
    referenceColumns.activity_start_time,
    referenceColumns.entry_type,
    referenceColumns.entry_create_time,
    referenceColumns.upload_name,
    referenceColumns.upload_create_time,
    referenceColumns.authors,
    referenceColumns.lab_ids,
    referenceColumns.mainfile,
    referenceColumns.upload_id,
  ],
  hidden: [
    'entry_create_time',
    'upload_name',
    'upload_create_time',
    'authors',
    'lab_ids',
    'mainfile',
    'upload_id',
  ],
}

export function ReferencesCard({
  title,
  emptyMessage,
  referenceEntries,
  isEntityEntry = false,
}: {
  title: string
  emptyMessage: string
  referenceEntries: ReferenceEntry[]
  isEntityEntry?: boolean
}) {
  const buildRowNavigation = useRowNavigation()
  const defaultMRTOptions = getDefaultMRTOptions<ReferenceEntry>()
  const layout = isEntityEntry ? entityColumnLayout : defaultColumnLayout

  const table = useMaterialReactTable({
    ...defaultMRTOptions,
    columns: layout.columns,
    data: referenceEntries,
    initialState: {
      density: 'compact',
      pagination: {pageIndex: 0, pageSize: 15},
      columnVisibility: Object.fromEntries(
        layout.hidden.map((id) => [id, false]),
      ),
    },
    muiTablePaperProps: {
      elevation: 0,
      sx: {
        backgroundColor: 'transparent',
        boxShadow: 'none',
      },
    },
    enableStickyHeader: false,
    muiTableContainerProps: {
      sx: {
        maxHeight: 'none',
      },
    },
    muiBottomToolbarProps: {
      sx: {
        boxShadow: 0,
      },
    },
    renderToolbarInternalActions: ({table}) => (
      <MRT_ShowHideColumnsButton table={table} />
    ),
    muiTableBodyRowProps: ({row}) => {
      const navHandlers = row.original.upload_id
        ? buildRowNavigation({
            to: `/projects/${row.original.upload_id}/entries/${row.original.entry_id}`,
          })
        : undefined
      return {
        ...navHandlers,
        sx: {
          cursor: row.original.upload_id ? 'pointer' : 'default',
        },
      }
    },
  })

  return (
    <Card sx={{width: '100%', mt: 2}}>
      <CardHeader title={title} />
      <CardContent sx={{display: 'flex', flexDirection: 'column', gap: 2}}>
        {referenceEntries.length === 0 ? (
          <Typography variant='body2' color='text.secondary'>
            {emptyMessage}
          </Typography>
        ) : (
          <MaterialReactTable table={table} />
        )}
      </CardContent>
    </Card>
  )
}

export default function EntryConnectivity() {
  const api = useApi()
  const {index} = useEntry()
  const entryId = index.entry_id as string

  const targetEntryIds = useMemo(
    () => getReferencingTargetEntryIds(index),
    [index],
  )

  const isEntityEntry = useMemo(() => getIsEntityEntry(index), [index])

  const {data: referencingEntries} = useSuspenseQuery(
    getEntryReferencesOptions(api, entryId, {targetEntryIds}),
  )

  const {data: referencedByEntries} = useSuspenseQuery(
    getEntryReferencesOptions(api, entryId),
  )

  const {data: sampleHistoryEntries} = useSuspenseQuery(
    getEntryReferencesOptions(api, entryId, {
      mode: 'sample-history',
      enabled: isEntityEntry,
    }),
  )

  const referencingReferenceEntries = useMemo(
    () => referencingEntries.map((entry) => ({...entry, referenced: false})),
    [referencingEntries],
  )

  const referencedByReferenceEntries = useMemo(
    () => referencedByEntries.map((entry) => ({...entry, referenced: true})),
    [referencedByEntries],
  )

  const sampleHistoryReferenceEntries = useMemo(
    () => sampleHistoryEntries.map((entry) => ({...entry, referenced: true})),
    [sampleHistoryEntries],
  )

  const {value: archive, loading} = useArchiveProperty<Archive>('')
  const {data: workflowArchive} = useQuery({
    ...getWorkflowOptions(api, entryId),
    enabled: !loading && !!archive && !archive.workflow2,
  })
  const connectivityArchive = archive?.workflow2 ? archive : workflowArchive

  return (
    <PageContent>
      <PageActions
        sx={{minHeight: 48}}
        title='Entry Connectivity'
        subtitle='Inspect references, workflows, and connections between this entry and other entries or resources.'
      />
      {connectivityArchive && connectivityArchive.workflow2 ? (
        <Card sx={{width: '100%', mt: 2}}>
          <CardHeader title='Workflow' />
          <CardContent sx={{height: 630, minHeight: 500, p: 2}}>
            <WorkflowView archive={connectivityArchive} />
          </CardContent>
        </Card>
      ) : null}
      <ReferencesCard
        title='Referencing the following entries'
        emptyMessage='Not referencing other entries.'
        referenceEntries={referencingReferenceEntries}
      />

      <ReferencesCard
        title='Referenced by the following entries'
        emptyMessage='Not referenced by other entries.'
        referenceEntries={referencedByReferenceEntries}
      />

      <ReferencesCard
        title='Activity references'
        emptyMessage='Not referenced by activities.'
        referenceEntries={sampleHistoryReferenceEntries}
        isEntityEntry={isEntityEntry}
      />
    </PageContent>
  )
}
