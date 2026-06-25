import {createFileRoute} from '@tanstack/react-router'

import {getUserOptions} from '../../api/queries'
import ProfileSubpage from '../../pages/settings/ProfileSubpage'
import {RouterContext} from '../__root'

export const Route = createFileRoute('/settings/profile')({
  component: ProfileSubpage,
  loader: async ({context}) => {
    const routerContext = context as RouterContext
    return routerContext.queryClient.ensureQueryData(
      getUserOptions(routerContext.api, 'me'),
    )
  },
})
