import {createFileRoute} from '@tanstack/react-router'

import {getActionSchemasQuery} from '../../api/queries'
import CreateActionsPage from '../../pages/actions/CreateActionsPage'
import {assertAuthentication} from '../../routeUtils'
import {RouterContext} from '../__root'

export type NewActionSearch = {
  actionId?: string
}

export const Route = createFileRoute('/actions/new')({
  component: CreateActionsPage,
  validateSearch: (search) => {
    return {
      actionId:
        typeof search.actionId === 'string' ? search.actionId : undefined,
    } as NewActionSearch
  },
  loader: async ({context}) => {
    assertAuthentication(context)
    const routerContext = context as RouterContext
    return routerContext.queryClient.ensureQueryData(
      getActionSchemasQuery(routerContext.api),
    )
  },
})
