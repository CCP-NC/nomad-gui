import {createFileRoute} from '@tanstack/react-router'

import {getInfoOptions} from '../../api/queries'
import DashboardViewerPage from '../../pages/dashboards/DashboardViewerPage'
import {RouterContext} from '../__root'

export const Route = createFileRoute('/dashboard-tools/$dashboardId')({
  component: DashboardViewerPage,
  loader: async ({context}) => {
    const routerContext = context as RouterContext
    return routerContext.queryClient.ensureQueryData(
      getInfoOptions(routerContext.api),
    )
  },
})
