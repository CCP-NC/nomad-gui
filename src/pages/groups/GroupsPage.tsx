import {Checkbox, FormControlLabel, FormGroup} from '@mui/material'
import {keepPreviousData, useSuspenseQuery} from '@tanstack/react-query'
import {useCallback, useState} from 'react'

import {getGroupsQuery} from '../../api/queries'
import useApi from '../../api/useApi'
import SearchField from '../../components/misc/SearchField'
import Page from '../../components/page/Page'
import {useSearchState} from '../../components/routing/useSearch'
import {TableActions} from '../../components/table/TableActions'
import useAuth from '../../hooks/useAuth'
import {GroupsSearch} from '../../routes/groups'
import CreateGroup from './CreateGroup'
import GroupsTable from './GroupsTable'

export default function GroupsPage() {
  const api = useApi()
  const {user} = useAuth()
  const [globalFilter, setGlobalFilter] = useState('')
  const [search, setSearch] = useSearchState<GroupsSearch>()
  const defaultUserId = user?.profile.sub ?? ''
  const userId = search.user_id ?? defaultUserId

  const {data} = useSuspenseQuery({
    ...getGroupsQuery(api!, {user_id: userId, ...search}),
    // @ts-expect-error Placeholder attribute not found by TS
    placeholderData: keepPreviousData,
  })

  const handleOnlyMyGroupsChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setSearch((prev: GroupsSearch) => ({
        ...prev,
        user_id: event.target.checked ? undefined : '',
      }))
    },
    [setSearch],
  )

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
              onChange={handleOnlyMyGroupsChange}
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
