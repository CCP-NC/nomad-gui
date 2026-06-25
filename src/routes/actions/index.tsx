import {createFileRoute} from '@tanstack/react-router'

import {getActionsOptions} from '../../api/queries'
import ActionsPage from '../../pages/actions/ActionsPage'
import {assertAuthentication} from '../../routeUtils'
import {RouterContext} from '../__root'

export const Route = createFileRoute('/actions/')({
  component: ActionsPage,
  loader: async ({context}) => {
    assertAuthentication(context)
    const routerContext = context as RouterContext
    return routerContext.queryClient.ensureInfiniteQueryData(
      getActionsOptions(routerContext.api),
    )
  },
})
