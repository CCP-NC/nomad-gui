import lodash from 'lodash'
import {User} from 'oidc-client-ts'

import {graphApi} from '../../utils/api'
import {resolveAllMDefs} from '../../utils/metainfo'
import {JSONObject} from '../../utils/types'
import {DefaultSearch, LoaderResult, RouteMatch} from './types'

export class DoesNotExistError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'DoesNotExist'
  }
}

/**
 * Parses the given key and returns the base key and the index if the key is
 * if the key is indexed (e.g. 'key[0]'). Otherwise, returns the key itself ans
 * `undefined`.
 */
export function getIndexedKey(key: string): [string, number | undefined] {
  const indexKeyMatch = key.match(/(?<key>\w+)\[(?<index>\d+)\]/)
  if (indexKeyMatch) {
    const arrayKey = indexKeyMatch.groups?.key as string
    const arrayIndex = parseInt(indexKeyMatch.groups?.index as string)
    return [arrayKey, arrayIndex]
  } else {
    return [key, undefined]
  }
}

export function getResponseForPath(
  path: string[],
  response: JSONObject,
  raiseDoesNotExistError: boolean = true,
): (JSONObject | undefined)[] {
  let currentData: JSONObject | undefined = response
  const result = path.map((pathSegment) => {
    const [key, index] = getIndexedKey(pathSegment)
    if (index !== undefined) {
      currentData = (currentData?.[key] as JSONObject[] | undefined)?.[index]
    } else if (key !== '') {
      currentData = currentData?.[key] as JSONObject | undefined
    }
    if (currentData === undefined && raiseDoesNotExistError) {
      throw new DoesNotExistError(`The entity with id ${key} does not exist.`)
    }
    return currentData
  })
  return result
}

export function getResponseForRoute(
  match: RouteMatch[],
  response: JSONObject,
): (JSONObject | undefined)[] {
  const path = match.map((match) => getRequestKey(match))
  return getResponseForPath(path, response)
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
      lodash.merge(request, next)
      return request
    }
    if (request[key] !== undefined) {
      lodash.merge(request[key], next)
    } else {
      request[key] = next
    }
    return request[key] as JSONObject
  }, request)

  return request
}

export default function loader(
  match: RouteMatch[],
  user?: User,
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
    const data = await graphApi(request, user)
    // TODO We should only resolve m_defs in archive data and not in uploads,
    // entries, files, etc. Currently we apply this to all and the complete
    // responses no matter what they are.
    resolveAllMDefs(data as JSONObject)
    return {
      routeData: getResponseForRoute(match, data as JSONObject),
      request: request,
      response: data as JSONObject,
    }
  }
}
