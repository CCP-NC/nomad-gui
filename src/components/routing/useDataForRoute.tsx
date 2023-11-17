import {useMemo} from 'react'

import useData, {UseDataArgs} from '../../hooks/useData'
import {DefaultToObject, JSONObject} from '../../utils/types'
import {createRequestForRoute, getResponseForRoute} from './loader'
import {Route} from './types'
import useRoute from './useRoute'

export type UseDataForRouteArgs<Request, Response> = UseDataArgs<
  Request,
  Response
> & {
  route?: Route<Request, Response>
}

export default function useDataForRoute<
  Request = JSONObject,
  Response = JSONObject,
>({
  request,
  initialData,
  update = true,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  route,
}: UseDataForRouteArgs<Request, Response>):
  | DefaultToObject<Response>
  | undefined {
  const {match} = useRoute()

  // We stringify the request. To only cause useData when the request
  // is different. Otherwise, changes on the route that do not affect the
  // request, will still cause new API calls.
  const fullRequestString = useMemo(() => {
    if (!request) {
      return undefined
    }
    const fullRequest = createRequestForRoute(match, (current) => {
      if (current === match[match.length - 1]) {
        return request as JSONObject
      }
    })
    return JSON.stringify(fullRequest)
  }, [match, request])

  const fullRequest = useMemo(() => {
    return fullRequestString ? JSON.parse(fullRequestString) : undefined
  }, [fullRequestString])

  const response = useData({request: fullRequest, update})

  if (response) {
    return getResponseForRoute(match, fullRequest, response)[
      match.length - 1
    ] as DefaultToObject<Response>
  }

  return response || initialData
}
