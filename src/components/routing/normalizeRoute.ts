import {assert} from '../../utils/utils'
import {DefaultSearch, Route} from './types'

export function routesEqual<
  RequestA,
  RequestB,
  ResponseA,
  ResponseB,
  SearchA extends DefaultSearch,
  SearchB extends DefaultSearch,
>(
  a: Route<RequestA, ResponseA, SearchA>,
  b: Route<RequestB, ResponseB, SearchB>,
) {
  assert(a && b)
  assert(
    a.routeId,
    `RouteId is not set on a route used for comparison. The route's path is ${a.path}.`,
  )
  assert(
    b.routeId,
    `RouteId is not set on a route used for comparison. The route's path is ${b.path}.`,
  )
  return a.routeId === b.routeId
}

const normalizedRoutes = new Map<Route, Route>()

export default function normalizeRoute(route: Route): Route {
  if (normalizedRoutes.has(route)) {
    return normalizedRoutes.get(route) as Route
  }

  // During hot reload, the routes might change identity and their connection
  // to the cache above. This also means they need a new routeId.
  const originalRoute = route
  const path = route.path.split('/')
  route = {
    ...route,
    path: path[path.length - 1],
  }
  for (let index = path.length - 2; index >= 0; index--) {
    route = {
      path: path[index],
      children: [route],
    }
  }

  const normalizedRoute: Route = {
    ...route,
  }
  normalizedRoutes.set(originalRoute, normalizedRoute)
  normalizedRoutes.set(normalizedRoute, normalizedRoute)

  if (route.children !== undefined) {
    normalizedRoute.children = route.children.map((child) =>
      normalizeRoute(child),
    )
  }

  if (route.onlyRender !== undefined) {
    const onlyRenderRoutes = Array.isArray(route.onlyRender)
      ? route.onlyRender
      : [route.onlyRender]

    normalizedRoute.onlyRender = onlyRenderRoutes.map((onlyRender) => {
      if (typeof onlyRender === 'string') {
        onlyRender = {path: onlyRender}
      }
      return normalizeRoute(onlyRender)
    })
  }

  return normalizedRoute
}
