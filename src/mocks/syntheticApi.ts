import {GraphRequest, UploadProcDataPagination} from '../models/requestModels'
import {GraphResponse} from '../models/responseModels'
import {JSONObject} from './../utils/utils'

function createEntry(id: string): JSONObject {
  return {
    entry_id: id,
    mainfile_path: `mainfile-for-${id}`,
    archive: {
      m_is: 'MSection',
      subSection: {
        m_is: 'MSection',
        quantity: {
          m_is: 'MValue',
          value: 'value',
        },
      },
      material: {
        m_is: 'MSection',
        name: {
          m_is: 'MValue',
          value: 'Material data ...',
        },
      },
    },
  }
}

function createEntities(
  count: number,
  factory: (index: number) => [string, JSONObject],
): JSONObject {
  return Array.from(Array(count).keys()).reduce((current, index) => {
    const [key, value] = factory(index)
    return {
      ...current,
      [key]: value,
    }
  }, {})
}

function createDirectory(
  depth: number = 0,
  prototype?: JSONObject,
  directories?: number,
  files?: number,
): JSONObject {
  return {
    m_is: 'Directory',
    ...(directories && depth > 0
      ? createEntities(directories, (index) => {
          return [
            `subDirectory${index}`,
            createDirectory(depth - 1, prototype, directories, files),
          ]
        })
      : {}),
    ...(files
      ? createEntities(files, (index) => {
          return [`file${index}`, {m_is: 'File', size: 1024}]
        })
      : {}),
    ...(prototype || {}),
  }
}

function createUpload(id: string, entries: number): JSONObject {
  return {
    upload_id: id,
    upload_name: `Upload for ${id}`,
    process_status: ['PROCESS', 'READY', 'FAILED', 'SUCCESS'][
      Math.floor(Math.random() * 4)
    ],
    upload_create_time: '2020-05-13T07:46:51.000Z',
    entries: createEntities(entries, (index) => {
      const entryId = `e${index}`
      return [entryId, createEntry(entryId)]
    }),
    files: createDirectory(3, {}, 3, 10),
  }
}

export const data = {
  uploads: Array.from(Array(10).keys()).reduce((current, index) => {
    const id = `p${index}`
    return {
      ...current,
      [id]: createUpload(id, 10),
    }
  }, {}),
}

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
      // everything recursive
      response[key] = nextData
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
        total: Object.keys(data).length,
        ...(typeof order === 'string' ? {order} : {}),
        ...(typeof order_by === 'string' ? {order_by} : {}),
      },
      query: {},
    }

    for (const key of Object.keys(data).filter(paginationFilter)) {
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
  console.log('### api request', JSON.stringify(request, null, 2))
  const response = filterData(request as JSONObject, data)
  console.log('### api response', response)
  return response
}
