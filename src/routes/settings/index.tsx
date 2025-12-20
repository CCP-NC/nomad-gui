import {createFileRoute} from '@tanstack/react-router'

import ProfileSubpage from '../../pages/settings/ProfileSubpage'
import {getUserQuery} from '../../queries/queries'
import {RouterContext} from '../__root'

export const Route = createFileRoute('/settings/')({
  component: ProfileSubpage,
  loader: async ({context}) => {
    const routerContext = context as RouterContext
    return routerContext.queryClient.ensureQueryData(
      getUserQuery(routerContext.api, 'me'),
    )
  },
})
