import {createFileRoute} from '@tanstack/react-router'

import {GroupsQuery, getGroupsOptions} from '../../api/queries'
import GroupsPage from '../../pages/groups/GroupsPage'
import {assertAuthentication} from '../../routeUtils'
import {RouterContext} from '../__root'

export type GroupsSearch = {
  order_by?: string
  order?: 'asc' | 'desc'
  page?: number
  /** Whether to only show the groups of the currently logged in user. */
  only_mine?: boolean
}

const groupsSearchDefaults: GroupsSearch = {
  order_by: 'group_name',
  order: 'desc',
  only_mine: true,
}

/**
 * Resolves the search params into the parameters for the groups query. Shared by
 * the route loader and the page so that they resolve the same user filter and
 * thus hit the same query cache entry.
 */
export function getGroupsQuery(
  search: GroupsSearch,
  myUserId?: string,
): GroupsQuery {
  return {
    order_by: search.order_by,
    order: search.order,
    page: search.page,
    user_id: search.only_mine ? myUserId : undefined,
  }
}

export const Route = createFileRoute('/groups/')({
  component: GroupsPage,
  validateSearch: (search) => {
    return {
      ...groupsSearchDefaults,
      ...search,
    } as GroupsSearch
  },
  loaderDeps: ({search}) => search as GroupsSearch,
  loader: async ({context, deps}) => {
    assertAuthentication(context)
    const routerContext = context as RouterContext
    return routerContext.queryClient.ensureQueryData(
      getGroupsOptions(
        routerContext.api,
        getGroupsQuery(deps, routerContext.auth.user?.profile.sub),
      ),
    )
  },
})
