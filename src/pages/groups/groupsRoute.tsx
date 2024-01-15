import {Route} from '../../components/routing/types'

const groupsRoute: Route = {
  path: 'groups',
  breadcrumb: <b>groups</b>,
  lazyComponent: async () => import('./GroupsPage'),
}

export default groupsRoute
