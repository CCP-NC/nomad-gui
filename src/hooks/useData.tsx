import {useEffect, useRef, useState} from 'react'

import api from '../utils/api'
import {DefaultToObject, JSONObject, JSONValue} from '../utils/types'
import {isObject} from '../utils/utils'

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

export type UseDataArgs<Request, Response> = {
  request?: Request
  initialData?: DefaultToObject<Response>
  update?: boolean
}

export default function useData<
  Q extends object = JSONObject,
  R extends object = JSONObject,
>({request, update = true, initialData}: UseDataArgs<Q, R>) {
  const requestRef = useRef<Q | undefined>(request)
  requestRef.current = request
  const [data, setData] = useState<JSONObject | undefined>()
  useEffect(() => {
    if (!request || !update) {
      return
    }
    const fetch = async () => {
      requestRef.current = request
      const result = await api(normalizeGraph(request as JSONObject))
      if (requestRef.current === request) {
        setData(result as JSONObject)
      }
    }
    fetch()
    return () => {
      requestRef.current = undefined
    }
  }, [requestRef, setData, request, update])

  return data || initialData
}
