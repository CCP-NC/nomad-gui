import SearchField from '../../components/misc/SearchField'
import {TableActions} from '../../components/table/TableActions'
import EntriesTable from './EntriesTable'

export default function Entries() {
  return (
    <>
      <TableActions
        search={<SearchField fullWidth={false} placeholder='Search entries' />}
      />
      <EntriesTable />
    </>
  )
}
