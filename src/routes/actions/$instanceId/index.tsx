import {createFileRoute} from '@tanstack/react-router'

import {getActionInstanceQuery} from '../../../api/queries'
import ActionInstanceOverview from '../../../pages/actions/ActionInstanceOverview'
import {RouterContext} from '../../__root'

export const Route = createFileRoute('/actions/$instanceId/')({
  component: ActionInstanceOverview,
  loader: async ({context, params}) => {
    const routerContext = context as RouterContext
    return routerContext.queryClient.ensureQueryData(
      getActionInstanceQuery(routerContext.api, params.instanceId),
    )
  },
})
