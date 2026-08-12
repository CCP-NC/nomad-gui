import {createFileRoute} from '@tanstack/react-router'

import {getNorthToolsOptions} from '../api/queries'
import NorthPage from '../pages/north/NorthPage'
import {assertAuthentication} from '../routeUtils'
import {RouterContext} from './__root'

export const Route = createFileRoute('/north-tools')({
  component: NorthPage,
  loader: async ({context}) => {
    assertAuthentication(context)
    const routerContext = context as RouterContext
    return routerContext.queryClient.ensureQueryData(
      getNorthToolsOptions(routerContext.api),
    )
  },
})
