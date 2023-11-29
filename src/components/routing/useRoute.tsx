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
  return useRouteContext() as unknown as RouteData<Request, Response, Search>
}
