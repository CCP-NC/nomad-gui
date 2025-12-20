import {createRootRouteWithContext} from '@tanstack/react-router'

import App from '../components/app/App'
import NotFound from '../components/routing/NotFound'
import RouterError from '../components/routing/RouterError'
import {Api} from '../hooks/ApiContext'
import {AuthType} from '../hooks/AuthContext'
import {queryClient} from '../queryClient'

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
