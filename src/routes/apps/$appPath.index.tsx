import {createFileRoute} from '@tanstack/react-router'

import {getAppQuery} from '../../api/queries'
import AppPage from '../../pages/apps/AppPage'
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
