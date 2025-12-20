import {Button} from '@mui/material'
import {useSuspenseQuery} from '@tanstack/react-query'

import UserCard from '../../components/cards/UserCard'
import {PageTitle} from '../../components/page/Page'
import {TableActions} from '../../components/table/TableActions'
import useApi from '../../hooks/useApi'
import useAuth from '../../hooks/useAuth'
import {getUserQuery} from '../../queries/queries'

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
      <TableActions
        title={<PageTitle>My Profile</PageTitle>}
        secondaryActions={[profileEditLink]}
      />

      <UserCard user={data} showEmail />
    </>
  )
}
