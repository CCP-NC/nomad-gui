import {createFileRoute} from '@tanstack/react-router'

import {getInfoOptions} from '../../api/queries'
import DashboardsPage from '../../pages/dashboards/DashboardsPage'
import {RouterContext} from '../__root'

export const Route = createFileRoute('/dashboard-tools/')({
  component: DashboardsPage,
  loader: async ({context}) => {
    const routerContext = context as RouterContext
    return routerContext.queryClient.ensureQueryData(
      getInfoOptions(routerContext.api),
    )
  },
})
