import {GraphRequest} from '../models/requestModels'
import {GraphResponse} from '../models/responseModels'
import {isObject} from '../utils/utils'
import {JSONObject, JSONValue, PageBasedPagination} from './../utils/types'
import * as syntheticApiData from './syntheticApi.data.json'

export const getData = () => syntheticApiData as JSONObject

function getEffectivePagination(pagination: PageBasedPagination): {
  page: number
  page_size: number
} {
  const page = pagination?.page
  const page_size = pagination?.page_size
  let effectivePage
  if (typeof page === 'string') {
    effectivePage = parseInt(page)
  } else if (typeof page === 'number') {
    effectivePage = page
  } else {
    effectivePage = 1
  }
  let effectivePageSize
  if (typeof page_size === 'string') {
    effectivePageSize = parseInt(page_size)
  } else if (typeof page_size === 'number') {
    effectivePageSize = page_size
  } else {
    effectivePageSize = 10
  }
  return {
    page: effectivePage,
    page_size: effectivePageSize,
  }
}

function filterData(request: JSONObject | '*', data: JSONObject): JSONObject {
  const response = {} as JSONObject
  if (request === '*') {
    for (const key of Object.keys(data)) {
      if (isObject(data[key])) {
        response[key] = {}
      } else {
        response[key] = data[key]
      }
    }
    return response
  }

  for (const [key, value] of Object.entries(request)) {
    const nextRequest = value as JSONObject | '*'
    if (key.startsWith('m_')) {
      continue
    }

    let keys: string[] = [key]
    if (key === '*') {
      const m_request = (request?.m_request || {}) as JSONObject
      const query = (m_request.query || {}) as JSONObject
      const pagination = (m_request.pagination || {}) as JSONObject
      const order = pagination?.order
      const order_by = pagination?.order_by
      const effectivePagination = getEffectivePagination(pagination)

      // apply the query
      let queriedKeys = Object.keys(data).filter(
        (key) =>
          !key.startsWith('m_') &&
          Object.keys(query).every((requestKey) => {
            let queryValue = query[requestKey]
            if (queryValue === undefined) {
              return true
            }
            if (!Array.isArray(queryValue)) {
              queryValue = [queryValue]
            }
            return (
              (queryValue as JSONValue[]).indexOf(
                (data[key] as JSONObject)[requestKey],
              ) >= 0
            )
          }),
      )
      const total = queriedKeys.length

      const specialKeys = Object.keys(data).filter((key) =>
        key.startsWith('m_'),
      )

      // sort
      if (
        typeof order_by === 'string' &&
        typeof order === 'string' &&
        ['asc', 'desc'].includes(order)
      ) {
        queriedKeys = queriedKeys.sort((a_key, b_key) => {
          const a_object = data[a_key] as JSONObject
          const b_object = data[b_key] as JSONObject
          const order_num = pagination.order === 'asc' ? 1 : -1
          const a = a_object[pagination.order_by as string]
          const b = b_object[pagination.order_by as string]
          if (a && b) {
            if (typeof a === 'number' && typeof b === 'number') {
              return (a - b) * order_num
            } else if (typeof a === 'string' && typeof b === 'string') {
              return a.localeCompare(b) * order_num
            } else return 1
          } else return 1
        })
      }

      // paginate
      queriedKeys = queriedKeys.slice(
        effectivePagination.page_size * (effectivePagination.page - 1),
        effectivePagination.page_size * effectivePagination.page,
      )

      // add the result to the response
      response.m_response = {
        pagination: {
          ...effectivePagination,
          total: total,
          ...(typeof order === 'string' ? {order} : {}),
          ...(typeof order_by === 'string' ? {order_by} : {}),
        },
        query: {},
      }
      for (const key of specialKeys) {
        response[key] = data[key]
      }
      keys = [...specialKeys, ...queriedKeys]
    }
    for (const key of keys) {
      const nextData = data[key]
      if (nextData === undefined) {
        continue
      }
      if (isObject(nextData) && !Array.isArray(nextData)) {
        response[key] = filterData(nextRequest, nextData as JSONObject)
      } else {
        response[key] = nextData
      }
    }
  }

  return response
}

export function callSyntheticApi(request: GraphRequest): GraphResponse {
  const response = filterData(request as JSONObject, getData())
  return response
}
