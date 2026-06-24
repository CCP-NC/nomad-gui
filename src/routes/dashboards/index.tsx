import {createFileRoute} from '@tanstack/react-router'

import {getInfoQuery} from '../../api/queries'
import DashboardsPage from '../../pages/dashboards/DashboardsPage'
import {RouterContext} from '../__root'

export const Route = createFileRoute('/dashboards/')({
  component: DashboardsPage,
  loader: async ({context}) => {
    const routerContext = context as RouterContext
    return routerContext.queryClient.ensureQueryData(
      getInfoQuery(routerContext.api),
    )
  },
})
