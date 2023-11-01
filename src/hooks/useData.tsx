import {useEffect, useMemo, useRef, useState} from 'react'
import {Route, RouteMatch} from '../hooks/useRoute'
import api from '../utils/api'
import {DefaultToObject, JSONObject, JSONValue} from '../utils/utils'
import {useRoute} from './useRoute'

class DoesNotExistError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'DoesNotExist'
  }
}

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
    const normalizedValue =
      typeof value === 'object' ? normalizeGraph(value as JSONObject) : value
    Object.assign(result, expandPaths(key, normalizedValue))
  })
  return result
}

function getQueryKey(match: RouteMatch) {
  if (!match.route.queryKey) {
    return match.path
  }
  if (typeof match.route.queryKey === 'string') {
    return match.route.queryKey
  }
  return match.route.queryKey(match.params)
}

export function createQueryForRoute(
  match: RouteMatch[],
  getQuery?: (match: RouteMatch) => JSONObject | undefined,
): JSONObject {
  const request = {} as JSONObject
  match.reduce((request, match) => {
    const next = (getQuery && getQuery(match)) || {}
    const key = getQueryKey(match)
    if (key === '') {
      return request
    }
    request[key] = next
    return next
  }, request)

  return request
}

export function getQueryDataForRoute(
  match: RouteMatch[],
  data: JSONObject,
): (JSONObject | undefined)[] {
  let current = data as JSONObject
  const result = match.map((match) => {
    const key = getQueryKey(match)
    if (key !== '') {
      current = current[key] as JSONObject
    }
    if (current === undefined) {
      throw new DoesNotExistError(`The entity with id ${key} does not exist.`)
    }
    return current
  })
  return result
}

export function routerLoader(match: RouteMatch[], search: unknown) {
  let isEmpty = true
  function getQuery(match: RouteMatch) {
    if (!match.route.request) {
      return {}
    }
    const request = match.route.request
    isEmpty = false
    if (typeof request === 'object') {
      return {...request}
    }
    return request(match.params, search) as JSONObject
  }

  const request = createQueryForRoute(match, getQuery)

  if (isEmpty) {
    return undefined
  }

  return async () => {
    const data = await api(request)
    return getQueryDataForRoute(match, data as JSONObject)
  }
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
  }, [requestRef, setData, request])

  return data || initialData
}

export type UseDataForRouteArgs<Request, Response> = UseDataArgs<
  Request,
  Response
> & {
  route?: Route<Request, Response>
}

export function useDataForRoute<Request = JSONObject, Response = JSONObject>({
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
    const fullRequest = createQueryForRoute(match, (current) => {
      if (current === match[match.length - 1]) {
        return request as JSONObject
      }
    })
    return JSON.stringify(fullRequest)
  }, [match, request])

  const fullRequest = useMemo(() => {
    return fullRequestString ? JSON.parse(fullRequestString) : undefined
  }, [fullRequestString, update])

  const data = useData({request: fullRequest, update})

  if (data) {
    return getQueryDataForRoute(match, data)[
      match.length - 1
    ] as DefaultToObject<Response>
  }

  return data || initialData
}

export type RouteResponse<T> = T extends Route<unknown, infer Response, unknown>
  ? DefaultToObject<Response>
  : JSONObject

export function useRouteData<
  Request = unknown,
  Response = unknown,
  Search = unknown,
>() {
  const {data} = useRoute<Request, Response, Search>()
  return data
}
