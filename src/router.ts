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
  interface StaticDataRouteOption {
    /**
     * Keep this route's component tree mounted (frozen and hidden) after
     * navigating away, so that returning to it preserves all component state
     * and DOM. On a nested route, its top-level ancestor is kept alive when
     * left while this route is active. Implemented by KeepAliveOutlet;
     * defaults to false.
     */
    keepAlive?: boolean
  }
}
