import {routesEqual} from './normalizeRoute'
import {DefaultSearch, Route} from './types'
import useRoute from './useRoute'

export function useAvailableRouteData<
  Request = unknown,
  Response = unknown,
  Search extends DefaultSearch = DefaultSearch,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
>(...route: Route<Request, Response, Search>[]) {
  const {route: usedRoute, response} = useRoute<Request, Response, Search>(
    ...route,
  )
  if (
    (route.length > 0 && !route.find((r) => routesEqual(r, usedRoute))) ||
    !response
  ) {
    return undefined
  }
  return response as Response
}

export default function useRouteData<
  Request = unknown,
  Response = unknown,
  Search extends DefaultSearch = DefaultSearch,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
>(...route: Route<Request, Response, Search>[]) {
  const response = useAvailableRouteData(...route) || {}
  // if (!response) {
  //   response = {}
  //   // throw new Error(
  //   //   'Route data should be available. This indicates a bug in <Routes/>.',
  //   // )
  // }
  return response as Response
}
