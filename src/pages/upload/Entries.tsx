import {useState} from 'react'

import SearchField from '../../components/misc/SearchField'
import {TableActions} from '../../components/table/TableActions'
import EntriesTable from './EntriesTable'

export default function Entries() {
  const [globalFilter, setGlobalFilter] = useState('')

  return (
    <>
      <TableActions
        search={
          <SearchField
            placeholder='Search entries'
            value={globalFilter}
            onChange={(event) => setGlobalFilter(event.target.value)}
            onClear={() => setGlobalFilter('')}
          />
        }
      />
      <EntriesTable />
    </>
  )
}
