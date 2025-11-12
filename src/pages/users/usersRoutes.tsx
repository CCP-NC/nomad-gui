import {Tooltip, Typography} from '@mui/material'

import {Route} from '../../components/routing/types'
import {UserRequest} from '../../models/graphRequestModels'
import {UserResponse} from '../../models/graphResponseModels'

export const userRoute: Route<UserRequest, UserResponse> = {
  routeId: 'user',
  path: ':userId',
  request: {},
  lazyComponent: async () => import('./UserPage'),
  breadcrumb: ({response}) => (
    <Tooltip title={(response?.user_id ?? '') as string}>
      <Typography sx={{maxWidth: 180, textOverflow: 'ellipsis'}} noWrap>
        {(response?.name ?? '') as string}
      </Typography>
    </Tooltip>
  ),
}

export const usersRoute: Route = {
  routeId: 'users',
  path: 'users',
  redirect: () => 'users/me',
  breadcrumb: <b>users</b>,
  children: [userRoute],
}

export default usersRoute
