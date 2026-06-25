import {Button} from '@mui/material'
import {useSuspenseQuery} from '@tanstack/react-query'
import {useNavigate} from '@tanstack/react-router'

import {getUserOptions} from '../../api/queries'
import useApi from '../../api/useApi'
import UserCard from '../../components/cards/UserCard'
import {ProfileIcon} from '../../components/misc/icons'
import Page from '../../components/page/Page'
import {PageActions} from '../../components/page/PageActions'
import {PageContent} from '../../components/page/PageContent'
import {
  PageHeader,
  PageHeaderValueTitle,
} from '../../components/page/PageHeader'
import useAuth from '../../hooks/useAuth'
import {Route as userRoute} from '../../routes/users/$userId'

export default function UserPage() {
  const api = useApi()
  const navigate = useNavigate()
  const {userId} = userRoute.useParams()
  const {data} = useSuspenseQuery(getUserOptions(api!, userId))
  const {isAuthenticated} = useAuth()

  const settingsLink = isAuthenticated && (
    <Button variant='contained' onClick={() => navigate({to: '/settings'})}>
      To My Settings
    </Button>
  )

  return (
    <Page>
      <PageHeader
        title={<PageHeaderValueTitle label='User' value={data.name} mt={0} />}
        actions={settingsLink}
      />
      <PageContent>
        <PageActions
          icon={<ProfileIcon color='primary' />}
          title='User Profile'
        />
        <UserCard user={data} />
      </PageContent>
    </Page>
  )
}
