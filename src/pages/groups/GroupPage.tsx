import Page from '../../components/page/Page'
import useRouteData from '../../components/routing/useRouteData'
import useAuth from '../../hooks/useAuth'
import GroupEditor from './GroupEditor'
import groupRoute from './groupRoute'

export default function GroupPage() {
  const group = useRouteData(groupRoute)
  const {user} = useAuth()
  const userMayEdit = group?.owner?.user_id === user?.profile.sub
  return (
    <Page>
      <GroupEditor editable={userMayEdit} />
    </Page>
  )
}
