import Page from '../../components/page/Page'
import useRouteData from '../../components/routing/useRouteData'
import useAuth from '../../hooks/useAuth'
import GroupEditor from './GroupEditor'
import groupRoute from './groupRoute'

export default function GroupPage() {
  const group = useRouteData(groupRoute)
  const {user} = useAuth()
  const member = group?.members_info?.find(
    (m) => m.user_id == user?.profile.sub,
  )
  const userMayEdit = ['owner', 'maintainer'].includes(member?.role ?? '')

  return (
    <Page>
      <GroupEditor editable={userMayEdit} />
    </Page>
  )
}
