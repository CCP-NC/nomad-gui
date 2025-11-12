import {Card, CardContent, Typography} from '@mui/material'

import {UserResponse} from '../../models/graphResponseModels'
import Value from '../values/containers/Value'
import Text from '../values/primitives/Text'

export interface UserCardProps {
  user: UserResponse
  showEmail?: boolean
}

export default function StatCard({user, showEmail = false}: UserCardProps) {
  return (
    <Card>
      <CardContent>
        <Typography variant='h2'>User Profile</Typography>
        <Value label='ID' value={user.user_id}>
          <Text />
        </Value>
        <Value label='Username' value={user.username}>
          <Text />
        </Value>
        {showEmail && (
          <Value label='Email' value={user.email}>
            <Text />
          </Value>
        )}
        <Value label='Full Name' value={user.name}>
          <Text />
        </Value>
        <Value label='Affiliation' value={user.affiliation}>
          <Text />
        </Value>
        <Value label='Affiliation address' value={user.affiliation_address}>
          <Text />
        </Value>
      </CardContent>
    </Card>
  )
}
