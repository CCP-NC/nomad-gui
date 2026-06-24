import {createFileRoute} from '@tanstack/react-router'

import {getInfoQuery} from '../../api/queries'
import DashboardViewerPage from '../../pages/dashboards/DashboardViewerPage'
import {RouterContext} from '../__root'

export const Route = createFileRoute('/dashboards/$dashboardId')({
  component: DashboardViewerPage,
  loader: async ({context}) => {
    const routerContext = context as RouterContext
    return routerContext.queryClient.ensureQueryData(
      getInfoQuery(routerContext.api),
    )
  },
})
