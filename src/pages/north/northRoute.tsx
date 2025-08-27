import {Route} from '../../components/routing/types'
import {GroupsRequest} from '../../models/graphRequestModels'
import {GroupsResponse} from '../../models/graphResponseModels'

const northRoute: Route<GroupsRequest, GroupsResponse> = {
  routeId: 'north',
  path: 'north',
  lazyComponent: async () => import('./NorthPage'),
  onlyRender: '',
  breadcrumb: <b>NORTH</b>,
}

export default northRoute
