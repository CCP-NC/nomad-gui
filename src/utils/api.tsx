import {GraphRequest, Pagination} from '../models/requestModels'
import {GraphResponse} from '../models/responseModels'
import {JSONObject} from './utils'

function createEntry(id: string): JSONObject {
  return {
    entry_id: id,
    mainfile_path: `mainfile-for-${id}`,
    archive: {
      material: 'Material data ...',
    },
  }
}

function createUpload(id: string, entries: number): JSONObject {
  return {
    upload_id: id,
    upload_name: `Upload for ${id}`,
    entries: Array.from(Array(entries).keys()).reduce((current, index) => {
      const id = `e${index}`
      return {
        ...current,
        [id]: createEntry(id),
      }
    }, {}),
    files: {
      d0: {
        d0_1: {
          f1: {
            size: 10,
          },
        },
      },
      d1: {
        f1: {
          size: 10,
        },
      },
    },
  }
}

const data = {
  uploads: Array.from(Array(10).keys()).reduce((current, index) => {
    const id = `p${index}`
    return {
      ...current,
      [id]: createUpload(id, 10),
    }
  }, {}),
}

function filterData(
  request: JSONObject,
  data: JSONObject,
  response?: JSONObject,
): JSONObject {
  response = response || ({} as JSONObject)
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
      ?.pagination as Pagination
    const effectivePagination = {
      page: pagination?.page || 0,
      page_size: pagination?.page_size || 10,
    }
    const paginationFilter = (key: string, index: number) => {
      return (
        effectivePagination.page_size * effectivePagination.page <= index &&
        index < effectivePagination.page_size * (effectivePagination.page + 1)
      )
    }
    response.m_response = {
      pagination: {
        ...effectivePagination,
        total: Object.keys(data).length,
      },
      query: {},
    }
    for (const key of Object.keys(data).filter(paginationFilter)) {
      response[key] = filterData(
        globRequest,
        data[key] as JSONObject,
        response[key] as JSONObject,
      )
    }
  }
  return response
}

export default function api(request: GraphRequest) {
  return new Promise<GraphResponse>((resolve, reject) => {
    setTimeout(() => {
      try {
        resolve(filterData(request as JSONObject, data))
      } catch (error) {
        reject(error)
      }
    }, 500)
  })
}
