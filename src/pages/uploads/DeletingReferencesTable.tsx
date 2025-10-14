import {DialogContentText} from '@mui/material'

import {ColumnDef} from '../../components/table/ControlledDataTable'
import PlainDataTable from '../../components/table/PlainDataTable'
import {EntryResponse} from '../../models/graphResponseModels'

interface EntryReference {
  target_mainfile: string
  target_upload_id: string
  target_entry_id: string
}

const isEntryResponse = (
  row: EntryResponse | EntryReference,
): row is EntryResponse => {
  return (row as EntryResponse).entry_id !== undefined
}

const columns: ColumnDef<EntryResponse | EntryReference>[] = [
  {
    accessorFn: (row) =>
      isEntryResponse(row) ? row.mainfile : row.target_mainfile,
    header: 'Mainfile',
    grow: true,
  },
  {
    accessorFn: (row) =>
      isEntryResponse(row) ? row.upload_id : row.target_upload_id,
    header: 'Upload ID',
    grow: true,
  },
]

interface DeletingReferencesTableProps {
  entryReferences: EntryReference[]
  brokenEntries: EntryResponse[]
  message?: string
}

export default function DeletingReferencesTable({
  entryReferences,
  brokenEntries,
  message,
}: DeletingReferencesTableProps) {
  return brokenEntries.length > 0 ? (
    <>
      <DialogContentText>
        <span style={{color: 'red'}}>
          {message ||
            'Warning: There are some entries which are referenced somewhere else.'}
        </span>
      </DialogContentText>
      <DialogContentText>
        References Being Deleted
        <PlainDataTable columns={columns} data={entryReferences} />
      </DialogContentText>
      <DialogContentText>
        Broken Entries
        <PlainDataTable columns={columns} data={brokenEntries} />
      </DialogContentText>
    </>
  ) : null
}
