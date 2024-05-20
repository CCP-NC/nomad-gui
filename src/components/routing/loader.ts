import api from '../../utils/api'
import {Metainfo} from '../../utils/metainfo'
import {JSONObject} from '../../utils/types'
import {DefaultSearch, LoaderResult, RouteMatch} from './types'

export class DoesNotExistError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'DoesNotExist'
  }
}

export function getResponseForRoute(
  match: RouteMatch[],
  request: JSONObject,
  response: JSONObject,
): (JSONObject | undefined)[] {
  let currentData = response
  let currentRequest = request
  const result = match.map((match) => {
    const key = getRequestKey(match)
    if (key !== '') {
      currentData = currentData[key] as JSONObject
      currentRequest = currentRequest[key] as JSONObject
    }
    if (currentData === undefined && currentRequest) {
      throw new DoesNotExistError(`The entity with id ${key} does not exist.`)
    }
    return currentData
  })
  return result
}

export function getRequestKey(match: RouteMatch) {
  if (!match.route.requestKey) {
    return match.path
  }
  if (typeof match.route.requestKey === 'string') {
    return match.route.requestKey
  }
  return match.route.requestKey({
    ...match,
    search: match.search as DefaultSearch,
  })
}

export function createRequestForRoute(
  match: RouteMatch[],
  getRequest: (match: RouteMatch, index: number) => JSONObject | undefined,
): JSONObject {
  const request = {} as JSONObject
  const lastIndexWithRequest = match.findLastIndex(getRequest)
  match.slice(0, lastIndexWithRequest + 1).reduce((request, match, index) => {
    const next = getRequest(match, index) || {}
    const key = getRequestKey(match)
    if (key === '') {
      Object.assign(request, next)
      return request
    }
    request[key] = next
    return next
  }, request)

  return request
}

export function resolveAllMDefs(data: JSONObject, metainfo?: Metainfo) {
  if (!metainfo) {
    metainfo = new Metainfo(data)
  }
  const m_def = (data.m_def as JSONObject)?.m_def
  if (typeof m_def === 'string') {
    data.m_def = metainfo.resolveSectionDef(m_def) as JSONObject
  }

  for (const key in data) {
    if (key.startsWith('m_')) {
      continue
    }
    const value = data[key]
    if (Array.isArray(value)) {
      for (const item in value) {
        if (typeof item === 'object') {
          resolveAllMDefs(item as JSONObject, metainfo)
        }
      }
    } else if (typeof value === 'object') {
      resolveAllMDefs(value as JSONObject, metainfo)
    }
  }
}

export default function loader(
  match: RouteMatch[],
): (() => Promise<LoaderResult>) | undefined {
  let isEmpty = true
  function getRequest(routeMatch: RouteMatch) {
    if (!routeMatch.route.request) {
      return
    }
    const request = routeMatch.route.request
    isEmpty = false
    if (typeof request === 'function') {
      return request({
        ...routeMatch,
        search: routeMatch.search as DefaultSearch,
      }) as JSONObject
    }
    return {...request}
  }

  const request = createRequestForRoute(match, getRequest)

  if (isEmpty) {
    return
  }

  return async () => {
    const data = await api(request)
    resolveAllMDefs(data as JSONObject)
    return {
      routeData: getResponseForRoute(match, request, data as JSONObject),
      request: request,
      response: data as JSONObject,
    }
  }
}
