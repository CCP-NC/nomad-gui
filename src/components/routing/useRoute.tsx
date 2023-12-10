import {DefaultSearch, Route, RouteData} from './types'
import useRouteContext from './useRouteContext'

export default function useRoute<
  Request = unknown,
  Response = unknown,
  Search extends DefaultSearch = DefaultSearch,
>(
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  route?: Route<Request, Response, Search>,
): RouteData<Request, Response, Search> {
  const {createRouteData, index, ...globalRouteData} = useRouteContext()

  if (route) {
    const {fullMatch} = globalRouteData
    for (let i = index; i >= 0; i--) {
      if (fullMatch[i].route.routeId === route.routeId) {
        return createRouteData(globalRouteData, i) as unknown as RouteData<
          Request,
          Response,
          Search
        >
      }
    }
  }
  return createRouteData(globalRouteData, index) as unknown as RouteData<
    Request,
    Response,
    Search
  >
}
