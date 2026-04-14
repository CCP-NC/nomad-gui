import {Alert, Box, Card, CardContent} from '@mui/material'
import {useSuspenseQuery} from '@tanstack/react-query'
import {useNavigate} from '@tanstack/react-router'
import {useMemo} from 'react'

import {getEntryReferencesQuery} from '../../api/queries'
import useApi from '../../api/useApi'
import {CardHeader} from '../../components/cards/CardHeader'
import {AccountTreeIcon} from '../../components/misc/icons'
import {PageActions} from '../../components/page/PageActions'
import {PageContent} from '../../components/page/PageContent'
import {ColumnDef} from '../../components/table/ControlledDataTable'
import PlainDataTable from '../../components/table/PlainDataTable'
import useEntry from './EntryContext'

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

type EntryReference = {
  target_entry_id?: string
}

type SectionDef = {
  definition_qualified_name?: string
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
  const navigate = useNavigate()

  const columns = useMemo<ColumnDef<ReferenceEntry>[]>(
    () => [
      {
        accessorFn: (row) => row.entry_name || 'unnamed',
        header: 'Name',
        grow: 1,
      },
      {
        accessorFn: (row) => row.entry_type || '-',
        header: 'Entry Type',
        grow: 1,
      },
      {
        accessorFn: (row) => row.mainfile || '-',
        header: 'Mainfile',
        grow: 1,
      },
    ],
    [],
  )

  return (
    <Card sx={{width: '100%', mt: 2}}>
      <CardHeader title={title} />
      <CardContent sx={{display: 'flex', flexDirection: 'column', gap: 2}}>
        {referenceEntries.length === 0 ? (
          <Alert severity='info'>{emptyMessage}</Alert>
        ) : (
          <Box sx={{maxHeight: 500, overflowY: 'auto', overflowX: 'hidden'}}>
            <PlainDataTable
              columns={columns}
              data={referenceEntries}
              onRowClick={(entry) => {
                if (!entry.upload_id) return
                navigate({
                  to: `/projects/${entry.upload_id}/entries/${entry.entry_id}`,
                })
              }}
            />
          </Box>
        )}
      </CardContent>
    </Card>
  )
}

export default function EntryConnectivity() {
  const api = useApi()
  const {index} = useEntry()
  const entryId = index.entry_id as string

  const targetEntryIds = useMemo(() => {
    const references = (index.entry_references || []) as EntryReference[]
    return [
      ...new Set(references.map((ref) => ref.target_entry_id).filter(Boolean)),
    ] as string[]
  }, [index.entry_references])

  const isEntityEntry = useMemo(
    () =>
      ((index.section_defs || []) as SectionDef[]).some(
        (def) =>
          def?.definition_qualified_name ===
          'nomad.datamodel.metainfo.basesections.v1.Entity',
      ),
    [index.section_defs],
  )

  const {data: referencingEntries} = useSuspenseQuery(
    getEntryReferencesQuery(api, entryId, {targetEntryIds}),
  )

  const {data: referencedByEntries} = useSuspenseQuery(
    getEntryReferencesQuery(api, entryId),
  )

  const {data: sampleHistoryEntries} = useSuspenseQuery(
    getEntryReferencesQuery(api, entryId, {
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

  return (
    <PageContent>
      <PageActions
        icon={<AccountTreeIcon color='primary' />}
        title='Entry connectivity'
      />
      <ReferencesCard
        title='Outgoing references'
        emptyMessage='Not referencing other entries.'
        referenceEntries={referencingReferenceEntries}
      />

      <ReferencesCard
        title='Incoming references'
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
