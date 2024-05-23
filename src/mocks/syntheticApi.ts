import lodash from 'lodash'

import {GraphRequest} from '../models/requestModels'
import {GraphResponse} from '../models/responseModels'
import {JSONObject, JSONValue, PageBasedPagination} from './../utils/types'
import * as syntheticApiData from './syntheticApi.data.json'

export const getData = () => syntheticApiData as unknown as JSONObject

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

type ApiParams = {
  references: string[]
  recursive?: boolean
}

function filterData(
  request: JSONObject | '*',
  data: JSONObject,
  apiParams: ApiParams,
): JSONObject {
  const {recursive} = apiParams
  const response = {} as JSONObject
  if (request === '*') {
    for (const key of Object.keys(data)) {
      if (lodash.isObject(data[key]) && !key.startsWith('m_') && !recursive) {
        response[key] = Object.fromEntries(
          Object.entries(data[key]).map(([key, value]) =>
            lodash.isObject(value) ? [key, {}] : [key, value],
          ),
        )
      } else {
        response[key] = data[key]
      }
    }
    return response
  }

  for (const [key, value] of Object.entries(request)) {
    const nextRequest = value as JSONObject | '*'
    if (key.startsWith('m_') && key !== 'm_def' && key !== 'm_annotations') {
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
      if (lodash.isObject(nextData) && !Array.isArray(nextData)) {
        response[key] = getResponse(
          nextRequest,
          nextData as JSONObject,
          apiParams,
        )
      } else if (Array.isArray(nextData)) {
        response[key] = nextData.map((item) => {
          if (lodash.isObject(item)) {
            return getResponse(nextRequest, item as JSONObject, apiParams)
          } else {
            return item
          }
        })
      } else {
        response[key] = nextData
      }
    }
  }

  return response
}

function getResponse(
  request: JSONObject | '*',
  data: JSONObject,
  apiParams: ApiParams,
): JSONObject {
  const {references} = apiParams
  const response = filterData(request, data, apiParams)

  const m_def = (response.m_def as JSONObject)?.m_def
  if (typeof m_def === 'string' && references.indexOf(m_def) === -1) {
    references.push(m_def)
  }

  return response
}

export function callSyntheticApi(
  request: GraphRequest,
  data?: JSONObject,
): GraphResponse {
  const usedData = data || getData()
  const references: string[] = []
  const response = getResponse(request as JSONObject, usedData, {references})

  for (const reference of references) {
    const referenceRequest = reference
      .split('/')
      .filter((segment) => segment !== '')
      .reverse()
      .reduce((current: JSONObject | undefined, next) => {
        return {
          [next]: current || '*',
        }
      }, undefined) as JSONObject
    lodash.merge(
      response,
      filterData(referenceRequest, usedData, {references, recursive: true}),
    )
  }
  return response
}
