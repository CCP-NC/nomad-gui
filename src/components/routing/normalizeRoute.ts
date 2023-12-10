import {Route} from './types'

const normalizedRoutes = new Map<Route, Route>()
const routeIds = {currentId: 1}

export default function normalizeRoute(route: Route): Route {
  if (route.routeId === undefined) {
    route.routeId = routeIds.currentId++
  }
  if (route.children) {
    route = {
      ...route,
      children: route.children.map((route) => {
        let normalizedRoute = normalizedRoutes.get(route)
        if (normalizedRoute) {
          return normalizedRoute
        }
        normalizedRoute = {path: ''}
        normalizedRoutes.set(route, normalizedRoute)
        Object.assign(normalizedRoute, normalizeRoute(route))

        return normalizedRoute
      }),
    }
  }

  if (route.onlyRender !== undefined) {
    if (!Array.isArray(route.onlyRender)) {
      route.onlyRender = [route.onlyRender]
    }
    route.onlyRender = route.onlyRender.map((onlyRender) => {
      if (typeof onlyRender === 'string') {
        onlyRender = {path: onlyRender}
      }
      return normalizeRoute(onlyRender)
    })
  }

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
  return route
}
