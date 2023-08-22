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
  query: JSONObject,
  data: JSONObject,
  result?: JSONObject,
): JSONObject {
  result = result || ({} as JSONObject)
  for (const key of Object.keys(query)) {
    if (key === '*') {
      // we add this later
      continue
    }
    const nextQuery = query[key]
    const nextData = data[key]
    if (nextData === undefined) {
      continue
    }
    if (nextQuery === '*') {
      // everything recursive
      result[key] = nextData
    } else {
      result[key] = filterData(
        nextQuery as JSONObject,
        nextData as JSONObject,
        result[key] as JSONObject,
      )
    }
  }
  const globQuery = query['*'] as JSONObject
  if (globQuery) {
    const pagination = (query?.m_request as JSONObject)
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
    result.m_response = {
      pagination: {
        ...effectivePagination,
        total: Object.keys(data).length,
      },
      query: {},
    }
    for (const key of Object.keys(data).filter(paginationFilter)) {
      result[key] = filterData(
        globQuery,
        data[key] as JSONObject,
        result[key] as JSONObject,
      )
    }
  }
  return result
}

export default function api(request: GraphRequest) {
  console.log('api', request)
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
