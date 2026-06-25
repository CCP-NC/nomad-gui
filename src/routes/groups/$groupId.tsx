import {createFileRoute} from '@tanstack/react-router'

import {getGroupOptions} from '../../api/queries'
import GroupPage from '../../pages/groups/GroupPage'
import {RouterContext} from '../__root'

export const Route = createFileRoute('/groups/$groupId')({
  component: GroupPage,
  loader: async ({context, params}) => {
    const routerContext = context as RouterContext
    return routerContext.queryClient.ensureQueryData(
      getGroupOptions(routerContext.api, params.groupId),
    )
  },
})
