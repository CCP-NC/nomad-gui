import {createRouter} from '@tanstack/react-router'

import {queryClient} from './api/queryClient'
import NotFound from './components/routing/NotFound'
import RouterError from './components/routing/RouterError'
import {routeTree} from './routeTree.gen'

export const router = createRouter({
  routeTree,
  defaultErrorComponent: RouterError,
  defaultNotFoundComponent: NotFound,
  // In development mode we mount the router at the root, but in production we mount it at
  // /prefix-to-replace, which will be replaced by the plugin Python code to the right
  // address.
  basepath: import.meta.env.DEV ? '/' : '/prefix-to-replace',
  scrollRestoration: true,
  context: {
    queryClient,
    api: undefined!, // placeholder, will be set in Router component
    auth: undefined!, // placeholder, will be set in Router component
  },
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
