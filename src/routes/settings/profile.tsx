import {createFileRoute} from '@tanstack/react-router'

import {getUserQuery} from '../../api/queries'
import ProfileSubpage from '../../pages/settings/ProfileSubpage'
import {RouterContext} from '../__root'

export const Route = createFileRoute('/settings/profile')({
  component: ProfileSubpage,
  loader: async ({context}) => {
    const routerContext = context as RouterContext
    return routerContext.queryClient.ensureQueryData(
      getUserQuery(routerContext.api, 'me'),
    )
  },
})
