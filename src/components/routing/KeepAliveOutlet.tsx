import {
  Outlet,
  RouterContextProvider,
  useMatches,
  useRouter,
} from '@tanstack/react-router'
import cloneDeep from 'lodash-es/cloneDeep'
import {ReactNode, createContext, useLayoutEffect, useState} from 'react'

/**
 * A wrapper around the TanStack Router Outlet that keeps certain routes mounted in the
 * DOM. As of TanStack Router v1, there is no native keep-alive feature for routes, so
 * this customized outlet is used. Inspired by:
 * https://github.com/TanStack/router/discussions/1447
 *
 * To use, set `staticData: {keepAlive: true}` on the route definition and
 * use this outlet instead of the normal Outlet.
 */
declare module '@tanstack/react-router' {
  interface StaticDataRouteOption {
    keepAlive?: boolean
  }
}
type CachedPage = {
  element: ReactNode
  matchId: string
}

type KeepAliveContextType = {
  cachedPages: Record<string, CachedPage>
}

const KeepAliveContext = createContext<KeepAliveContextType>({
  cachedPages: {},
})

export function KeepAliveOutlet() {
  const matches = useMatches()
  const router = useRouter()
  const [cachedPages, setCachedPages] = useState<Record<string, CachedPage>>({})

  const currentMatch = matches[matches.length - 1]
  const keepAlive = currentMatch?.staticData?.keepAlive

  // Use a stable key for the current route
  const matchKey =
    currentMatch?.id +
    (currentMatch?.params ? JSON.stringify(currentMatch.params) : '')

  // Without useLayoutEffect, there is a flash of unmounted content
  useLayoutEffect(() => {
    if (keepAlive && matchKey && !cachedPages[matchKey]) {
      // Clone the router instance to preserve state for the cached route tree
      const frozenRouter = cloneDeep(router)
      setCachedPages((prev) => ({
        ...prev,
        [matchKey]: {
          element: (
            <RouterContextProvider router={frozenRouter}>
              <Outlet />
            </RouterContextProvider>
          ),
          matchId: currentMatch.id,
        },
      }))
    }
  }, [matchKey, keepAlive, cachedPages, router, currentMatch?.id])

  return (
    <KeepAliveContext.Provider value={{cachedPages}}>
      {/* Render cached pages (hidden when not active) */}
      {Object.entries(cachedPages).map(([key, cached]) => (
        <div
          key={key}
          style={{
            display: key === matchKey ? 'block' : 'none',
            height: '100%',
            width: '100%',
          }}
        >
          {cached.element}
        </div>
      ))}

      {/* Render non-keepAlive routes normally */}
      {!keepAlive && <Outlet />}
    </KeepAliveContext.Provider>
  )
}
