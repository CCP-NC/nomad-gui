import {createFileRoute} from '@tanstack/react-router'

import CreateActionsPage from '../../pages/actions/CreateActionsPage'
import {getActionSchemasQuery} from '../../queries/queries'
import {assertAuthentication} from '../../routeUtils'
import {RouterContext} from '../__root'

export const Route = createFileRoute('/actions/new')({
  component: CreateActionsPage,
  loader: async ({context}) => {
    assertAuthentication(context)
    const routerContext = context as RouterContext
    return routerContext.queryClient.ensureQueryData(
      getActionSchemasQuery(routerContext.api),
    )
  },
})
