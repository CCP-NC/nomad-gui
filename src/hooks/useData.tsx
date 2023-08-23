import {useEffect, useMemo, useRef, useState} from 'react'
import {Params} from 'wouter'
import {BaseRoute, RouteMatch} from '../hooks/useRoute'
import api from '../utils/api'
import {JSONObject} from '../utils/utils'
import {QueryParams, useRoute} from './useRoute'

class DoesNotExistError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'DoesNotExist'
  }
}

export interface Route<
  Q extends object = JSONObject,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  R extends object = JSONObject,
> extends BaseRoute<Route<object, object>> {
  queryKey?: string | ((params: Params) => string)
  query?: Q | ((params: Params, query: QueryParams) => Q)
}

declare module '../hooks/useRoute' {
  interface Register {
    route: Route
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
  const query = {} as JSONObject
  match.reduce((query, match) => {
    const next = (getQuery && getQuery(match)) || {}
    const key = getQueryKey(match)
    if (key === '') {
      return query
    }
    query[key] = next
    return next
  }, query)

  return query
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

export function routerLoader(match: RouteMatch[], queryParams: QueryParams) {
  let isEmpty = true
  function getQuery(match: RouteMatch) {
    if (!match.route.query) {
      return {}
    }
    isEmpty = false
    if (typeof match.route.query === 'object') {
      return {...match.route.query}
    }
    return match.route.query(match.params, queryParams) as JSONObject
  }

  const query = createQueryForRoute(match, getQuery)

  if (isEmpty) {
    return undefined
  }

  return async () => {
    const data = await api(query)
    return getQueryDataForRoute(match, data as JSONObject)
  }
}

export default function useData<
  Q extends object = JSONObject,
  R extends object = JSONObject,
>(query: Q) {
  const queryRef = useRef<Q | undefined>(query)
  queryRef.current = query
  const [data, setData] = useState<JSONObject | undefined>()
  useEffect(() => {
    const fetch = async () => {
      queryRef.current = query
      const result = await api(query as JSONObject)
      if (queryRef.current === query) {
        setData(result as JSONObject)
      }
    }
    fetch()
    return () => {
      queryRef.current = undefined
    }
  }, [queryRef, setData, query])

  return data as R | undefined
}

export function useDataForRoute<
  Q extends object = JSONObject,
  R extends object = JSONObject,
>(query: Q, route?: Route<Q, R>) {
  const {match} = useRoute()
  const fullQuery = useMemo(() => {
    return createQueryForRoute(match, (current) => {
      if (current === match[match.length - 1]) {
        return query as JSONObject
      }
    })
  }, [match, query])
  const data = useData(fullQuery)

  if (data) {
    return getQueryDataForRoute(match, data)[match.length - 1] as R
  }

  return data
}

export function useRouteData<
  R extends object = JSONObject,
  Q extends object = JSONObject,
>(route?: Route<Q, R>): R {
  const {data} = useRoute()
  return data as R
}
