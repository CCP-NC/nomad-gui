import {createFileRoute} from '@tanstack/react-router'

import ActionInstancePage from '../../pages/actions/ActionInstancePage'
import {getActionInstanceQuery} from '../../queries/queries'
import {RouterContext} from '../__root'

export const Route = createFileRoute('/actions/$instanceId')({
  component: ActionInstancePage,
  loader: async ({context, params}) => {
    const routerContext = context as RouterContext
    return routerContext.queryClient.ensureQueryData(
      getActionInstanceQuery(routerContext.api, params.instanceId),
    )
  },
})
