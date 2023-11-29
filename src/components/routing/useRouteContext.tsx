import React, {ReactElement, useContext} from 'react'

import {DefaultSearch, RouteData} from './types'

export type RouteContextValue<
  Request = unknown,
  Response = unknown,
  Search extends DefaultSearch = DefaultSearch,
> = RouteData<Request, Response, Search> & {
  element?: ReactElement
}

export const context = React.createContext<RouteContextValue | null>(null)

export default function useRouteContext() {
  const contextValue = useContext(context)
  if (!contextValue) {
    throw new Error(
      'No route context. Did you forget to wrap your components in <Route>.',
    )
  }
  return contextValue
}
