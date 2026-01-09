import {createRootRouteWithContext} from '@tanstack/react-router'

import {Api} from '../api/ApiContext'
import {queryClient} from '../api/queryClient'
import App from '../components/app/App'
import NotFound from '../components/routing/NotFound'
import RouterError from '../components/routing/RouterError'
import {AuthType} from '../hooks/AuthContext'

export type RouterContext = {
  queryClient: typeof queryClient
  api: Api
  auth: AuthType
}

export const Route = createRootRouteWithContext<RouterContext>()({
  component: App,
  notFoundComponent: NotFound,
  errorComponent: RouterError,
})
