import {Checkbox, FormControlLabel, FormGroup} from '@mui/material'
import {keepPreviousData, useSuspenseQuery} from '@tanstack/react-query'
import {useState} from 'react'

import SearchField from '../../components/misc/SearchField'
import Page from '../../components/page/Page'
import {TableActions} from '../../components/table/TableActions'
import useApi from '../../hooks/useApi'
import useAuth from '../../hooks/useAuth'
import {getGroupsQuery} from '../../queries/queries'
import {GroupsSearch, groupsRoute} from '../../routeExports'
import CreateGroup from './CreateGroup'
import GroupsTable from './GroupsTable'

export default function GroupsPage() {
  const api = useApi()
  const {user} = useAuth()
  const [globalFilter, setGlobalFilter] = useState('')
  const navigate = groupsRoute.useNavigate()
  const search = groupsRoute.useSearch()
  const {data} = useSuspenseQuery({
    ...getGroupsQuery(api!, search),
    // @ts-expect-error Placeholder attribute not found by TS
    placeholderData: keepPreviousData,
  })
  const defaultUserId = user?.profile.sub ?? ''
  const userId = search.user_id || defaultUserId

  return (
    <Page
      title='Groups'
      subtitle='View and manage user groups here. Projects can also be shared with groups instead of single users.'
    >
      <FormGroup row sx={{mb: 1}}>
        <FormControlLabel
          control={
            <Checkbox
              disabled={!user}
              checked={!!user && userId === defaultUserId}
              onChange={(event) => {
                navigate({
                  search: (prev: GroupsSearch) => ({
                    ...prev,
                    user_id: event.target.checked ? defaultUserId : '',
                  }),
                })
              }}
            />
          }
          label='Only my groups'
        />
      </FormGroup>
      <TableActions
        primaryActions={<CreateGroup />}
        search={
          <SearchField
            placeholder='Search groups'
            value={globalFilter}
            onChange={(event) => setGlobalFilter(event.target.value)}
            onClear={() => setGlobalFilter('')}
          />
        }
      />
      <GroupsTable data={data} />
    </Page>
  )
}
