import {Button} from '@mui/material'

import UserCard from '../../components/cards/UserCard'
import {PageTitle} from '../../components/page/Page'
import useRouteData from '../../components/routing/useRouteData'
import {TableActions} from '../../components/table/TableActions'
import useAuth from '../../hooks/useAuth'
import {profileRoute} from './settingsRoutes'

export default function ProfileSubpage() {
  const user = useRouteData(profileRoute)
  const {isAuthenticated, settings} = useAuth()

  const profileEditLink = isAuthenticated && (
    <Button
      variant='contained'
      href={`${settings.authority}/account`}
      target='_blank'
      rel='noreferrer'
    >
      Edit Profile
    </Button>
  )

  return (
    <>
      <TableActions
        title={<PageTitle>My Profile</PageTitle>}
        secondaryActions={[profileEditLink]}
      />

      <UserCard user={user} showEmail />
    </>
  )
}
