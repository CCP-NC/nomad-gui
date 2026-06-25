import {keepPreviousData, useSuspenseQuery} from '@tanstack/react-query'

import {getGroupsOptions} from '../../api/queries'
import useApi from '../../api/useApi'
import {GroupIcon} from '../../components/misc/icons'
import Page from '../../components/page/Page'
import {PageActions} from '../../components/page/PageActions'
import {PageContent} from '../../components/page/PageContent'
import {
  PageHeader,
  PageHeaderValueTitle,
} from '../../components/page/PageHeader'
import {useSearchState} from '../../components/routing/useSearch'
import useAuth from '../../hooks/useAuth'
import {GroupsSearch} from '../../routes/groups'
import CreateGroup from './CreateGroup'
import GroupsTable from './GroupsTable'

export default function GroupsPage() {
  const api = useApi()
  const {user} = useAuth()
  const [search] = useSearchState<GroupsSearch>()
  const defaultUserId = user?.profile.sub ?? ''
  const userId = search.user_id ?? defaultUserId

  const {data} = useSuspenseQuery({
    ...getGroupsOptions(api!, {user_id: userId, ...search}),
    // @ts-expect-error Placeholder attribute not found by TS
    placeholderData: keepPreviousData,
  })

  return (
    <Page>
      <PageHeader
        title={<PageHeaderValueTitle value='Groups' />}
        subtitle='View and manage user groups here. Projects can also be shared with groups instead of single users.'
      />
      <PageContent>
        <PageActions
          icon={<GroupIcon color='primary' />}
          title='All Groups'
          xs={{
            right: <CreateGroup />,
          }}
        />
        <GroupsTable data={data} />
      </PageContent>
    </Page>
  )
}
