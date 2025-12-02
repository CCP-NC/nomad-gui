import {isEmpty, isEqual} from 'lodash-es'
import {User} from 'oidc-client-ts'

import {graphApi} from '../../utils/api'
import {removeInternalRefs, resolveAllMDefs} from '../../utils/metainfo'
import {JSONObject} from '../../utils/types'
import {assert} from '../../utils/utils'
import {DefaultSearch, LoaderResult, RouteMatch} from './types'

export class DoesNotExistError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'DoesNotExist'
  }
}

/**
 * Parses the given key and returns the base key and the index if the key is
 * if the key is indexed (e.g. 'key[0]'). Otherwise, returns the key itself and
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
  path: string,
  response: JSONObject,
  raiseDoesNotExistError: boolean = true,
): JSONObject | undefined {
  let currentResponse: JSONObject | undefined = response
  let result
  path.split('/').forEach((pathSegment) => {
    const [key, index] = getIndexedKey(pathSegment)
    if (index !== undefined) {
      currentResponse = (currentResponse?.[key] as JSONObject[] | undefined)?.[
        index
      ]
    } else if (key !== '') {
      currentResponse = currentResponse?.[key] as JSONObject | undefined
    }
    if (currentResponse === undefined && raiseDoesNotExistError) {
      throw new DoesNotExistError(`The entity with id ${key} does not exist.`)
    }
    result = currentResponse
  })
  return result
}

export function getResponsesForRoute(
  match: RouteMatch[],
  response: JSONObject,
): (JSONObject | undefined)[] {
  let parentPath: string | undefined
  let requestPaths: (string | undefined)[] = []
  match.forEach((iMatch, index) => {
    // Reset parent path if the route overrides the request
    if (iMatch.route.overrideRequest) {
      requestPaths = Array(index).fill(undefined)
      parentPath = ''
    }
    const path = getRequestPath(match, index, parentPath)
    if (path !== undefined) {
      parentPath = path
    }
    requestPaths.push(path)
  })
  return requestPaths.map((path, index) => {
    if (path === undefined) {
      return undefined
    }
    const hasRequest = match[index].route.request !== undefined
    const responseForPath = getResponseForPath(path, response, hasRequest)
    if (responseForPath === undefined) {
      return undefined
    }

    const transformResponse =
      match[index].route.response || ((response: unknown) => response)
    return transformResponse(responseForPath, {
      ...match[index],
      search: match[index].search as DefaultSearch,
    }) as JSONObject
  })
}

function getRequestPath(
  match: RouteMatch[],
  index: number,
  parentPath?: string,
): string | undefined {
  const {route} = match[index]

  if (route.requestPath) {
    return typeof route.requestPath === 'string'
      ? route.requestPath
      : route.requestPath(match, index)
  }

  const key = getRequestKey(match[index])
  return key === '' ? parentPath : parentPath ? `${parentPath}/${key}` : key
}

function getRequestKey(match: RouteMatch) {
  if (match.route.requestKey === undefined) {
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
  getRequest: (
    match: RouteMatch,
    index: number,
    fullMatch: RouteMatch[],
  ) => JSONObject | undefined,
  routeRequests?: JSONObject[],
): JSONObject {
  let requests: {[path: string]: JSONObject} = {}
  let parentPath: string | undefined

  match.forEach((iMatch, index) => {
    const request = getRequest(iMatch, index, match)
    const path = getRequestPath(match, index, parentPath)
    // Reset requests if the route overrides the request
    if (iMatch.route.overrideRequest) {
      requests = {}
    }
    if (request) {
      assert(path !== undefined, 'Request for empty paths are not supported.')
      requests[path] = request
      if (routeRequests) {
        routeRequests[index] = request
      }
    }
    parentPath = path
  })

  const rootRequest = {} as JSONObject
  Object.entries(requests).forEach(([path, request]) => {
    const segments = path.split('/')
    let currentRequest: JSONObject = rootRequest
    segments.forEach((key) => {
      if (currentRequest[key] === undefined) {
        currentRequest[key] = {}
      }
      currentRequest = currentRequest[key] as JSONObject
    })
    Object.assign(currentRequest, request)
  })

  return rootRequest
}

type Entries = Record<string, {entry_id: string; [key: string]: unknown}>

export function addEntryIdToResponse(
  matches: RouteMatch[],
  response: JSONObject & {entries?: Entries},
): boolean {
  // Grab the first RouteMatch whose route defines `initialEntryId`
  const matchWithEntry = matches.find(
    (m) => typeof m.route.initialEntryId === 'function',
  )
  const entryId = matchWithEntry?.route.initialEntryId?.(matchWithEntry)

  if (!entryId) return false

  // If we already have entries, ensure there is exactly one and update it
  const existingEntries = response.entries
  if (existingEntries) {
    const entryObjs = Object.values(existingEntries)

    if (entryObjs.length !== 1) return false

    entryObjs[0].entry_id = entryId
    return true
  }

  // Otherwise create a new single-entry map
  response.entries = {[entryId]: {entry_id: entryId}}
  return true
}

export default function loader(
  match: RouteMatch[],
  user?: User,
  cache: {
    request?: JSONObject
    response?: JSONObject
  } = {},
): (() => Promise<LoaderResult>) | undefined {
  function getRequest(
    routeMatch: RouteMatch,
    index: number,
    fullMatch: RouteMatch[],
  ) {
    if (!routeMatch.route.request) {
      return
    }
    const request = routeMatch.route.request
    if (typeof request === 'function') {
      return request(
        {
          ...routeMatch,
          search: routeMatch.search as DefaultSearch,
        },
        fullMatch,
        index,
      ) as JSONObject
    }
    return {...request}
  }

  const routeRequests = [] as JSONObject[]
  const request = createRequestForRoute(match, getRequest, routeRequests)
  const emptyRequest = isEmpty(request)

  // Helper to build and return the loader result.
  const buildLoaderResult = (response: JSONObject): LoaderResult => ({
    routeResponses: getResponsesForRoute(match, response),
    routeRequests: routeRequests,
    request,
    response,
  })

  // Handle the case where no request is defined.
  if (emptyRequest) {
    const response: JSONObject = {}
    if (addEntryIdToResponse(match, response)) {
      return async () => buildLoaderResult(response)
    }
    return
  }

  return async () => {
    // Reuse the cached response if the request has not changed.
    const response: JSONObject =
      isEqual(request, cache.request) && cache.response
        ? cache.response
        : ((await graphApi(request, user)) as JSONObject)

    addEntryIdToResponse(match, response)
    cache.request = request
    cache.response = response

    // This resolves all definitions and resolves internal references.
    resolveAllMDefs(response)
    removeInternalRefs(response)

    return buildLoaderResult(response)
  }
}
