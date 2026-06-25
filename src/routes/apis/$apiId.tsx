import {createFileRoute} from '@tanstack/react-router'

import {getInfoOptions} from '../../api/queries'
import ApiViewerPage from '../../pages/apis/ApiViewerPage'
import {RouterContext} from '../__root'

export const Route = createFileRoute('/apis/$apiId')({
  component: ApiViewerPage,
  loader: async ({context}) => {
    const routerContext = context as RouterContext
    return routerContext.queryClient.ensureQueryData(
      getInfoOptions(routerContext.api),
    )
  },
})
