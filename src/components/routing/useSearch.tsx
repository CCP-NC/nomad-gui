import {DefaultSearch, Route} from './types'
import useRoute from './useRoute'

export default function useSearch<
  Request = unknown,
  Response = unknown,
  Search extends DefaultSearch = DefaultSearch,
>(
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  route?: Route<Request, Response, Search>,
) {
  const {search} = useRoute()
  return search
}
