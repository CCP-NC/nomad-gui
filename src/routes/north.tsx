import {createFileRoute} from '@tanstack/react-router'

import NotFound from '../components/routing/NotFound'
import RouterError from '../components/routing/RouterError'
import {getNORTHQuery} from '../hooks/useTools'
import NorthPage from '../pages/north/NorthPage'
import {assertAuthentication} from '../routeUtils'
import {RouterContext} from './__root'

export const Route = createFileRoute('/north')({
  component: NorthPage,
  notFoundComponent: NotFound,
  errorComponent: RouterError,
  loader: async ({context}) => {
    assertAuthentication(context)
    const routerContext = context as RouterContext
    return routerContext.queryClient.ensureQueryData(
      getNORTHQuery(routerContext.api),
    )
  },
})
