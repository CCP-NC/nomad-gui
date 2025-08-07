import {useState} from 'react'

import SearchField from '../../components/misc/SearchField'
import useSelect from '../../components/navigation/useSelect'
import Page from '../../components/page/Page'
import {TableActions} from '../../components/table/TableActions'
import GroupsActions from './GroupsActions'
import GroupsTable from './GroupsTable'
import GroupsTableFilterMenu from './GroupsTableFilterMenu'

export default function GroupsPage() {
  const {pageVariant} = useSelect()
  const [globalFilter, setGlobalFilter] = useState('')

  return (
    <Page
      variant={pageVariant}
      title='Groups'
      subtitle='View and manage user groups here. Projects can also be shared with groups instead of single users.'
    >
      <GroupsTableFilterMenu />
      <TableActions
        primaryActions={<GroupsActions />}
        search={
          <SearchField
            placeholder='Search groups'
            value={globalFilter}
            onChange={(event) => setGlobalFilter(event.target.value)}
            onClear={() => setGlobalFilter('')}
          />
        }
      />
      <GroupsTable />
    </Page>
  )
}
