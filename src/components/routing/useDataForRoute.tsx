import {useMemo} from 'react'

import useData, {UseDataParams, UseDataResult} from '../../hooks/useData'
import {DefaultToObject, JSONObject} from '../../utils/types'
import {createRequestForRoute, getResponseForRoute} from './loader'
import {Route} from './types'
import useRoute from './useRoute'

export type UseDataForRouteParams<
  Request = unknown,
  Response = unknown,
> = UseDataParams<Request> & {
  route?: Route<Request, Response>
}

/**
 * A hook that fetches data from the API based on a request that is relative
 * to the currently rendered route.
 *
 * @returns The response containing the fetched data or undefined if the data
 *   is not available yet.
 */
export default function useDataForRoute<
  Request = JSONObject,
  Response = JSONObject,
>({
  request,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  route,
  ...useDataParams
}: UseDataForRouteParams<Request, Response>): UseDataResult<Response> {
  const {match} = useRoute()

  const fullRequest = useMemo(() => {
    if (!request) {
      return undefined
    }
    return createRequestForRoute(match, (current) => {
      if (current === match[match.length - 1]) {
        return request as JSONObject
      }
    })
    // The match is not part of the dependency array because it will change
    // but the change should not have an effect on the request.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request])

  const {data, ...otherUseDataResults} = useData({
    request: fullRequest,
    ...useDataParams,
  })
  const response =
    data && fullRequest
      ? getResponseForRoute(match, fullRequest, data)[match.length - 1]
      : undefined

  return {
    ...otherUseDataResults,
    data: response as DefaultToObject<Response> | undefined,
  }
}
