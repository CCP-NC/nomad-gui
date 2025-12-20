import {createFileRoute} from '@tanstack/react-router'

import AppsPage from '../../pages/apps/AppsPage'
import {getAppsQuery} from '../../queries/queries'
import {RouterContext} from '../__root'

export const Route = createFileRoute('/apps/')({
  component: AppsPage,
  loader: async ({context}) => {
    const routerContext = context as RouterContext
    return routerContext.queryClient.ensureQueryData(
      getAppsQuery(routerContext.api),
    )
  },
})
