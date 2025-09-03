import {useState} from 'react'

import SearchField from '../../components/misc/SearchField'
import {PageTitle} from '../../components/page/Page'
import {TableActions} from '../../components/table/TableActions'
import EntriesTable from './EntriesTable'

export default function Entries() {
  const [globalFilter, setGlobalFilter] = useState('')

  return (
    <>
      <TableActions
        title={<PageTitle title='Project entries' sx={{mt: 0, mb: 0}} />}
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
