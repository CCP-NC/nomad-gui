import {createFileRoute} from '@tanstack/react-router'

import GroupsPage from '../../pages/groups/GroupsPage'
import {getGroupsQuery} from '../../queries/queries'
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
    const routerContext = context as RouterContext
    return routerContext.queryClient.ensureQueryData(
      getGroupsQuery(routerContext.api, deps),
    )
  },
})
