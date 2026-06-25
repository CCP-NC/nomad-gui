import {createFileRoute} from '@tanstack/react-router'

import {getInfoOptions} from '../../api/queries'
import ApisPage from '../../pages/apis/ApisPage'
import {RouterContext} from '../__root'

export const Route = createFileRoute('/apis/')({
  component: ApisPage,
  loader: async ({context}) => {
    const routerContext = context as RouterContext
    return routerContext.queryClient.ensureQueryData(
      getInfoOptions(routerContext.api),
    )
  },
})
