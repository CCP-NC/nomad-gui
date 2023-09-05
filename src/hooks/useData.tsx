import {useEffect, useMemo, useRef, useState} from 'react'
import {Route, RouteMatch} from '../hooks/useRoute'
import api from '../utils/api'
import {DefaultToObject, JSONObject} from '../utils/utils'
import {useRoute} from './useRoute'

class DoesNotExistError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'DoesNotExist'
  }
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

export default function useData<
  Q extends object = JSONObject,
  R extends object = JSONObject,
>(request: Q) {
  const requestRef = useRef<Q | undefined>(request)
  requestRef.current = request
  const [data, setData] = useState<JSONObject | undefined>()
  useEffect(() => {
    const fetch = async () => {
      requestRef.current = request
      const result = await api(request as JSONObject)
      if (requestRef.current === request) {
        setData(result as JSONObject)
      }
    }
    fetch()
    return () => {
      requestRef.current = undefined
    }
  }, [requestRef, setData, request])

  return data as R | undefined
}

export function useDataForRoute<Request = JSONObject, Response = JSONObject>(
  request: Request,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  route?: Route<Request, Response>,
): DefaultToObject<Response> | undefined {
  const {match} = useRoute()
  const fullQuery = useMemo(() => {
    return createQueryForRoute(match, (current) => {
      if (current === match[match.length - 1]) {
        return request as JSONObject
      }
    })
  }, [match, request])
  const data = useData(fullQuery)

  if (data) {
    return getQueryDataForRoute(match, data)[
      match.length - 1
    ] as DefaultToObject<Response>
  }

  return data
}

export type RouteResponse<T> = T extends Route<unknown, infer Response, unknown>
  ? DefaultToObject<Response>
  : JSONObject

export function useRouteData<
  Request = unknown,
  Response = unknown,
  Search = unknown,
>(route?: Route<Request, Response, Search>) {
  const {data} = useRoute(route)
  return data
}
