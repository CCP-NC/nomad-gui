import {createRootRouteWithContext} from '@tanstack/react-router'

import {Api} from '../api/ApiContext'
import {queryClient} from '../api/queryClient'
import App from '../components/app/App'
import {AuthType} from '../hooks/AuthContext'

export type RouterContext = {
  queryClient: typeof queryClient
  api: Api
  auth: AuthType
}

export const Route = createRootRouteWithContext<RouterContext>()({
  component: App,
})
