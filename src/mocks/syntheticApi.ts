import {GraphRequest, UploadProcDataPagination} from '../models/requestModels'
import {GraphResponse} from '../models/responseModels'
import {JSONObject, JSONValue} from './../utils/utils'
import * as syntheticApiData from './syntheticApi.data.json'

export const getData = () => syntheticApiData as JSONObject

function sortData(
  data: JSONObject,
  order_by: string,
  order: string,
): JSONObject {
  const dataArray = Object.entries(data)

  dataArray.sort((a_object, b_object) => {
    const order_num = order === 'asc' ? 1 : -1
    const a = (a_object[1] as JSONObject)[order_by]
    const b = (b_object[1] as JSONObject)[order_by]
    if (a && b) {
      if (typeof a === 'number' && typeof b === 'number') {
        return (a - b) * order_num
      } else if (typeof a === 'string' && typeof b === 'string') {
        return a.localeCompare(b) * order_num
      } else return 1
    } else return 1
  })

  const sortedData = Object.fromEntries(dataArray)
  return sortedData
}

function getEffectivePagination(pagination: UploadProcDataPagination): {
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

function filterData(
  request: JSONObject | '*',
  data: JSONObject,
  response?: JSONObject,
): JSONObject {
  response = response || ({} as JSONObject)
  if (request === '*') {
    for (const key of Object.keys(data)) {
      if (typeof data[key] === 'object') {
        continue
      }
      response[key] = data[key]
    }
    return response
  }
  for (const key of Object.keys(request)) {
    if (key === '*') {
      // we add this later
      continue
    }
    const nextRequest = request[key]
    const nextData = data[key]
    if (nextData === undefined) {
      continue
    }
    if (nextRequest === '*') {
      // TODO evaluate potential depth parameters from m_response
      // to get recursive results to a certain depth
      if (typeof nextData === 'object') {
        const result = {...nextData} as JSONObject
        Object.keys(result).forEach((key) => {
          if (typeof result[key] === 'object') {
            result[key] = {}
          }
        })
        response[key] = result
      } else {
        response[key] = nextData
      }
    } else {
      response[key] = filterData(
        nextRequest as JSONObject,
        nextData as JSONObject,
        response[key] as JSONObject,
      )
    }
  }
  const globRequest = request['*'] as JSONObject
  if (globRequest) {
    const query =
      ((request?.m_request as JSONObject)?.query as JSONObject) || {}
    const queryFilteredDataKeys = Object.keys(data).filter((key: string) => {
      return Object.keys(query).every((queryKey) => {
        return (
          (query[queryKey] as JSONValue[]).indexOf(
            (data[key] as JSONObject)[queryKey],
          ) >= 0
        )
      })
    })
    const pagination = (request?.m_request as JSONObject)
      ?.pagination as UploadProcDataPagination
    const order = pagination?.order
    const order_by = pagination?.order_by
    const effectivePagination = getEffectivePagination(pagination)
    if (
      typeof order_by === 'string' &&
      typeof order === 'string' &&
      ['asc', 'desc'].includes(order)
    ) {
      data = sortData(data, order_by, order)
    }
    const paginationFilter = (key: string, index: number) => {
      return (
        effectivePagination.page_size * (effectivePagination.page - 1) <=
          index &&
        index < effectivePagination.page_size * effectivePagination.page
      )
    }
    response.m_response = {
      pagination: {
        ...effectivePagination,
        total: queryFilteredDataKeys.length,
        ...(typeof order === 'string' ? {order} : {}),
        ...(typeof order_by === 'string' ? {order_by} : {}),
      },
      query: {},
    }

    for (const key of queryFilteredDataKeys.filter(paginationFilter)) {
      if (key.startsWith('m_')) {
        response[key] = data[key]
      } else {
        response[key] = filterData(
          globRequest,
          data[key] as JSONObject,
          response[key] as JSONObject,
        )
      }
    }
  }
  return response
}

export function callSyntheticApi(request: GraphRequest): GraphResponse {
  const response = filterData(request as JSONObject, getData())
  // console.log('###', JSON.stringify(response, null, 2))
  return response
}
