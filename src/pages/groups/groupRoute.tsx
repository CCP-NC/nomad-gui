import {Tooltip, Typography} from '@mui/material'

import {Route} from '../../components/routing/types'
import {
  GraphUserGroupRequest,
  GraphUserGroupResponse,
} from '../../models/groupTypes'

const groupRoute: Route<GraphUserGroupRequest, GraphUserGroupResponse> = {
  routeId: 'group',
  path: ':groupId',
  request: {},
  lazyComponent: async () => import('./GroupPage'),
  breadcrumb: ({response}) => (
    <Tooltip title={(response?.group_id ?? '') as string}>
      <Typography sx={{maxWidth: 180, textOverflow: 'ellipsis'}} noWrap>
        {(response?.group_name ?? '') as string}
      </Typography>
    </Tooltip>
  ),
}

export default groupRoute
