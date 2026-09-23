import {Alert, Card, CardContent} from '@mui/material'
import {useQuery, useSuspenseQuery} from '@tanstack/react-query'
import {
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
import {PolylineIcon} from '../../components/misc/icons'
import {PageActions} from '../../components/page/PageActions'
import {PageContent} from '../../components/page/PageContent'
import {getDefaultMRTOptions} from '../../components/table/tableOptions'
import {useRowNavigation} from '../../components/table/useRowNavigation'
import Text from '../../components/values/primitives/Text'
import {Archive} from '../../models/archive'
import useEntry from './EntryContext'
import {
  getIsEntityEntry,
  getReferencingTargetEntryIds,
} from './entryConnectivityHelpers'

export type ReferenceEntry = {
  entry_id: string
  entry_name?: string
  entry_type?: string
  mainfile?: string
  upload_id?: string
  referenced: boolean
}

type ReferenceEntryResponseData = Omit<ReferenceEntry, 'referenced'>

export type EntryReferencesQueryResponse = {
  data: ReferenceEntryResponseData[]
}

function ReferencesCard({
  title,
  emptyMessage,
  referenceEntries,
}: {
  title: string
  emptyMessage: string
  referenceEntries: ReferenceEntry[]
}) {
  const buildRowNavigation = useRowNavigation()
  const defaultMRTOptions = getDefaultMRTOptions<ReferenceEntry>()
  const columnHelper = useMemo(
    () => createMRTColumnHelper<ReferenceEntry>(),
    [],
  )

  const columns = useMemo(
    () => [
      columnHelper.accessor('entry_name', {
        header: 'Name',
        grow: 1,
        Cell: ({cell}) => (
          <Text value={cell.getValue<string>() || 'unnamed'} fullWidth />
        ),
      }),
      columnHelper.accessor('entry_type', {
        header: 'Entry Type',
        grow: 1,
        Cell: ({cell}) => (
          <Text value={cell.getValue<string>() || '-'} fullWidth />
        ),
      }),
      columnHelper.accessor('mainfile', {
        header: 'Mainfile',
        grow: 1,
        Cell: ({cell}) => (
          <Text value={cell.getValue<string>() || '-'} fullWidth />
        ),
      }),
    ],
    [columnHelper],
  )

  const table = useMaterialReactTable({
    ...defaultMRTOptions,
    columns,
    data: referenceEntries,
    initialState: {
      density: 'compact',
      pagination: {pageIndex: 0, pageSize: 15},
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
          <Alert severity='info'>{emptyMessage}</Alert>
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
        icon={<PolylineIcon color='primary' />}
        title='Entry connectivity'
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
        emptyMessage='Not referenced by other entries..'
        referenceEntries={referencedByReferenceEntries}
      />

      <ReferencesCard
        title='Activity references'
        emptyMessage='Not referenced by activities.'
        referenceEntries={sampleHistoryReferenceEntries}
      />
    </PageContent>
  )
}
