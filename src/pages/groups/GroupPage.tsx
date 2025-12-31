import {useSuspenseQuery} from '@tanstack/react-query'

import Page from '../../components/page/Page'
import useApi from '../../hooks/useApi'
import useAuth from '../../hooks/useAuth'
import {getGroupQuery} from '../../queries/queries'
import {Route as groupRoute} from '../../routes/groups/$groupId'
import GroupEditor from './GroupEditor'

export default function GroupPage() {
  const api = useApi()
  const {user} = useAuth()
  const {groupId} = groupRoute.useParams()
  const {data} = useSuspenseQuery(getGroupQuery(api!, groupId))
  const member = data?.members_info?.find((m) => m.user_id == user?.profile.sub)
  const userMayEdit = ['owner', 'maintainer'].includes(member?.role ?? '')

  return (
    <Page>
      <GroupEditor data={data} editable={userMayEdit} />
    </Page>
  )
}
