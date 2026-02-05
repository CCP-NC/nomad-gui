import {Button} from '@mui/material'
import {useSuspenseQuery} from '@tanstack/react-query'

import {getUserQuery} from '../../api/queries'
import useApi from '../../api/useApi'
import UserCard from '../../components/cards/UserCard'
import {ProfileIcon} from '../../components/misc/icons'
import {PageActions} from '../../components/page/PageActions'
import useAuth from '../../hooks/useAuth'

export default function ProfileSubpage() {
  const api = useApi()
  const {isAuthenticated, settings} = useAuth()
  const {data} = useSuspenseQuery(getUserQuery(api!, 'me'))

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
      <PageActions
        icon={<ProfileIcon color='primary' />}
        title='User Profile'
        primaryActions={profileEditLink}
      />
      <UserCard user={data} showEmail />
    </>
  )
}
