import {createFileRoute} from '@tanstack/react-router'

import AppPage from '../../pages/apps/AppPage'
import {getAppQuery} from '../../queries/queries'
import {RouterContext} from '../__root'

export const Route = createFileRoute('/apps/$appPath/')({
  component: AppPage,
  staticData: {keepAlive: true},
  loader: async ({context, params}) => {
    const routerContext = context as RouterContext
    return routerContext.queryClient.ensureQueryData(
      getAppQuery(routerContext.api, params.appPath),
    )
  },
})
