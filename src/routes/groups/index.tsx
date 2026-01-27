import {createFileRoute} from '@tanstack/react-router'

import {getGroupsQuery} from '../../api/queries'
import NotFound from '../../components/routing/NotFound'
import RouterError from '../../components/routing/RouterError'
import GroupsPage from '../../pages/groups/GroupsPage'
import {assertAuthentication} from '../../routeUtils'
import {RouterContext} from '../__root'

export type GroupsSearch = {
  order_by?: string
  order?: 'asc' | 'desc'
  page?: number
  user_id?: string
}

const groupsSearchDefaults: GroupsSearch = {
  order_by: 'group_name',
  order: 'desc',
}

export const Route = createFileRoute('/groups/')({
  component: GroupsPage,
  notFoundComponent: NotFound,
  errorComponent: RouterError,
  validateSearch: (search) => {
    return {
      ...groupsSearchDefaults,
      ...search,
    } as GroupsSearch
  },
  loaderDeps: ({search: {order_by, order}}) => ({
    order_by,
    order,
  }),
  loader: async ({context, deps}) => {
    assertAuthentication(context)
    const routerContext = context as RouterContext
    return routerContext.queryClient.ensureQueryData(
      getGroupsQuery(routerContext.api, deps),
    )
  },
})
