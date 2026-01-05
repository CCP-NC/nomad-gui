import {createFileRoute} from '@tanstack/react-router'

import NotFound from '../../components/routing/NotFound'
import RouterError from '../../components/routing/RouterError'
import {getActionsQuery} from '../../hooks/useActions'
import ActionsPage from '../../pages/actions/ActionsPage'
import {assertAuthentication} from '../../routeUtils'
import {RouterContext} from '../__root'

export const Route = createFileRoute('/actions/')({
  component: ActionsPage,
  notFoundComponent: NotFound,
  errorComponent: RouterError,
  loader: async ({context}) => {
    assertAuthentication(context)
    const routerContext = context as RouterContext
    return routerContext.queryClient.ensureQueryData(
      getActionsQuery(routerContext.api),
    )
  },
})
