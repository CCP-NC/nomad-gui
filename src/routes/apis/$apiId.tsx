import {createFileRoute} from '@tanstack/react-router'

import {getInfoQuery} from '../../api/queries'
import ApiViewerPage from '../../pages/apis/ApiViewerPage'
import {RouterContext} from '../__root'

export const Route = createFileRoute('/apis/$apiId')({
  component: ApiViewerPage,
  loader: async ({context}) => {
    const routerContext = context as RouterContext
    return routerContext.queryClient.ensureQueryData(
      getInfoQuery(routerContext.api),
    )
  },
})
