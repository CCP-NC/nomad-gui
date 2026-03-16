import {isObject} from 'lodash-es'

import {ENV} from '../utils/env'
import {JSONObject, JSONValue} from '../utils/types'

export function getUrl(path: string) {
  if (/^https?:\/\//i.test(path)) {
    return path
  }
  const base = ENV.API_URL?.replace(/\/+$/, '') || ''
  const rel = path.replace(/^\/+/, '')
  return `${base}/${rel}`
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
    let normalizedValue: JSONValue
    if (Array.isArray(value)) {
      normalizedValue = value.map((item) =>
        isObject(item) ? normalizeGraph(item as JSONObject) : item,
      )
    } else if (isObject(value)) {
      normalizedValue = normalizeGraph(value as JSONObject)
    } else {
      normalizedValue = value
    }
    Object.assign(result, expandPaths(key, normalizedValue))
  })
  return result
}
