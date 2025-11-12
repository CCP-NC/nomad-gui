import {Button} from '@mui/material'

import UserCard from '../../components/cards/UserCard'
import Page, {PageTitle} from '../../components/page/Page'
import useRoute from '../../components/routing/useRoute'
import useRouteData from '../../components/routing/useRouteData'
import {TableActions} from '../../components/table/TableActions'
import useAuth from '../../hooks/useAuth'
import {userRoute} from './usersRoutes'

export default function GroupPage() {
  const user = useRouteData(userRoute)
  const {navigate} = useRoute()
  const {isAuthenticated} = useAuth()

  const settingsLink = isAuthenticated && (
    <Button variant='contained' onClick={() => navigate({path: '/settings'})}>
      To My Settings
    </Button>
  )

  return (
    <Page>
      <TableActions
        title={<PageTitle>User: {user.name}</PageTitle>}
        secondaryActions={[settingsLink]}
      />
      <UserCard user={user} />
    </Page>
  )
}
