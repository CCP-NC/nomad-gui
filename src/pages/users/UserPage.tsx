import {Button} from '@mui/material'
import {useSuspenseQuery} from '@tanstack/react-query'
import {useNavigate} from '@tanstack/react-router'

import UserCard from '../../components/cards/UserCard'
import Page, {PageTitle} from '../../components/page/Page'
import {TableActions} from '../../components/table/TableActions'
import useApi from '../../hooks/useApi'
import useAuth from '../../hooks/useAuth'
import {getUserQuery} from '../../queries/queries'
import {Route as userRoute} from '../../routes/users/$userId'

export default function UserPage() {
  const api = useApi()
  const navigate = useNavigate()
  const {userId} = userRoute.useParams()
  const {data} = useSuspenseQuery(getUserQuery(api!, userId))
  const {isAuthenticated} = useAuth()

  const settingsLink = isAuthenticated && (
    <Button variant='contained' onClick={() => navigate({to: '/settings'})}>
      To My Settings
    </Button>
  )

  return (
    <Page>
      <TableActions
        title={<PageTitle>User: {data.name}</PageTitle>}
        secondaryActions={[settingsLink]}
      />
      <UserCard user={data} />
    </Page>
  )
}
