import {createFileRoute} from '@tanstack/react-router'

import GroupPage from '../../pages/groups/GroupPage'
import {getGroupQuery} from '../../queries/queries'
import {RouterContext} from '../__root'

export const Route = createFileRoute('/groups/$groupId')({
  component: GroupPage,
  loader: async ({context, params}) => {
    const routerContext = context as RouterContext
    return routerContext.queryClient.ensureQueryData(
      getGroupQuery(routerContext.api, params.groupId),
    )
  },
})
