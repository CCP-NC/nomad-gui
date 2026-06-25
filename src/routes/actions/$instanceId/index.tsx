import {createFileRoute} from '@tanstack/react-router'

import {getActionInstanceOptions} from '../../../api/queries'
import ActionInstanceOverview from '../../../pages/actions/ActionInstanceOverview'
import {RouterContext} from '../../__root'

export const Route = createFileRoute('/actions/$instanceId/')({
  component: ActionInstanceOverview,
  loader: async ({context, params}) => {
    const routerContext = context as RouterContext
    return routerContext.queryClient.ensureQueryData(
      getActionInstanceOptions(routerContext.api, params.instanceId),
    )
  },
})
