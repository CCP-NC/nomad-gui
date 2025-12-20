import {createRouter} from '@tanstack/react-router'

import {queryClient} from './queryClient'
import {routeTree} from './routeTree.gen'

export const router = createRouter({
  routeTree,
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
