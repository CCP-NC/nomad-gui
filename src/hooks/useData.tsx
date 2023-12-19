import {useCallback, useEffect, useRef, useState} from 'react'
import {usePrevious} from 'react-use'

import {resolveAllMDefs} from '../components/routing/loader'
import api from '../utils/api'
import {DefaultToObject, JSONObject, JSONValue} from '../utils/types'
import {isObject} from '../utils/utils'
import useRender from './useRender'

/**
 * Returns a new request object that reduces all keys with path separators
 * in the given request. E.g. `{uploads/id:{'*':'*'}}` will become `{uploads:{id:{'*':'*'}}}`.
 */
export function normalizeGraph(request: JSONObject): JSONObject {
  function expandPaths(path: string, obj: JSONValue): JSONObject {
    const pathSegments = path.split('/')
    const result = {} as JSONObject
    pathSegments.reduce(
      (currentRequest: JSONObject, pathSegment: string, index) => {
        const isLast = index === pathSegments.length - 1
        const next = isLast ? (obj as JSONObject) : {}
        currentRequest[pathSegment] = next
        return next
      },
      result,
    )
    return result
  }
  const result = {} as JSONObject
  Object.keys(request).forEach((key) => {
    const value = request[key]
    const normalizedValue = isObject(value)
      ? normalizeGraph(value as JSONObject)
      : value
    Object.assign(result, expandPaths(key, normalizedValue))
  })
  return result
}

export type UseDataParams<Request> = {
  /**
   * The request object that is used to fetch data. A different request will
   * tigger a new fetch.
   */
  request?: Request
  /**
   * If false (default), the data will be fetched immediately and if the
   * request changes. If true, the data will only be fetched when
   * fetch is called.
   */
  noImplicitFetch?: boolean
}

export type UseDataResult<Response> = {
  data?: DefaultToObject<Response>
  loading: boolean
  /**
   * A callback that triggers a new fetch when called. This will
   * cause two renders, one with loading=true and one with the new data.
   */
  fetch: () => void
}

/**
 * A hook that fetches data from the API based on a request.
 * @returns The response containing the fetched data or undefined if the data
 *  is not available yet.
 */
export default function useData<
  Request extends object = JSONObject,
  Response extends object = JSONObject,
>({
  request,
  noImplicitFetch = false,
}: UseDataParams<Request>): UseDataResult<Response> {
  const requestRef = useRef<Request | undefined>()
  const [data, setData] = useState<JSONObject | undefined>()
  const render = useRender()

  if (request !== usePrevious(request) && request && !noImplicitFetch) {
    requestRef.current = request
  }

  const fetch = useCallback(() => {
    if (!request) {
      return
    }
    requestRef.current = request
    const fetch = async () => {
      const result = await api(normalizeGraph(request as JSONObject))
      resolveAllMDefs(result as JSONObject)
      if (requestRef.current === request) {
        requestRef.current = undefined
        setData(result as JSONObject)
      }
    }
    fetch()
    return () => {
      requestRef.current = undefined
    }
  }, [requestRef, setData, request])

  useEffect(() => {
    if (!noImplicitFetch) {
      return fetch()
    }
  }, [fetch, noImplicitFetch])

  const fetchAndRender = useCallback(() => {
    fetch()
    render()
  }, [fetch, render])

  return {
    data: data as DefaultToObject<Response> | undefined,
    loading: requestRef.current !== undefined,
    fetch: fetchAndRender,
  }
}
