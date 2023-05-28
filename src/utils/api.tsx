import {Params} from 'wouter'
import {BaseRoute, RouteMatch} from '../hooks/useRoute'
import {JSONObject} from './utils'

class DoesNotExistError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'DoesNotExist'
  }
}

export type Query = JSONObject

export type Upload = JSONObject & {
  upload_id: string
  upload_name?: string
  entries: {
    [entry_id: string]: Entry
  }
  raw: Path
}

export type Entry = JSONObject & {
  entry_id: string
  entry_name?: string
}

export type Data = JSONObject & {
  uploads?: {
    [upload_id: string]: Upload
  }
}

export type Path = JSONObject

export type Directory = Path & {
  [name: string]: Path
}

export type File = Path & {
  size?: number
}

export interface Route extends BaseRoute<Route> {
  queryKey?: string | ((params: Params) => string)
  query?: JSONObject | ((params: Params) => JSONObject)
}

declare module '../hooks/useRoute' {
  interface Register {
    route: Route
  }
}

function getQueryKey(match: RouteMatch) {
  if (!match.route.queryKey) {
    return match.path
  }
  if (typeof match.route.queryKey === 'string') {
    return match.route.queryKey
  }
  return match.route.queryKey(match.params)
}

export function createQueryForRoute(
  match: RouteMatch[],
  getQuery?: (match: RouteMatch) => JSONObject | undefined,
): JSONObject {
  const query = {} as JSONObject
  match.reduce((query, match) => {
    const next = (getQuery && getQuery(match)) || {}
    const key = getQueryKey(match)
    if (key === '') {
      return query
    }
    query[key] = next
    return next
  }, query)

  return query
}

export function getQueryDataForRoute(
  match: RouteMatch[],
  data: JSONObject,
): (JSONObject | undefined)[] {
  let current = data as JSONObject
  const result = match.map((match) => {
    const key = getQueryKey(match)
    if (key !== '') {
      current = current[key] as JSONObject
    }
    if (current === undefined) {
      throw new DoesNotExistError(`The entity with id ${key} does not exist.`)
    }
    return current
  })
  return result
}

export function routerLoader(match: RouteMatch[]) {
  let isEmpty = true
  function getQuery(match: RouteMatch) {
    if (!match.route.query) {
      return {}
    }
    isEmpty = false
    if (typeof match.route.query === 'object') {
      return {...match.route.query}
    }
    return match.route.query(match.params)
  }

  const query = createQueryForRoute(match, getQuery)

  if (isEmpty) {
    return undefined
  }

  return async () => {
    const data = await api(query)
    return getQueryDataForRoute(match, data)
  }
}

function createEntry(id: string): Entry {
  return {
    entry_id: id,
    entry_name: `Entry for ${id}`,
    archive: {
      material: 'Material data ...',
    },
  }
}

function createUpload(id: string, entries: number): Upload {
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
    raw: {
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
    for (const key of Object.keys(data)) {
      result[key] = filterData(
        globQuery,
        data[key] as JSONObject,
        result[key] as JSONObject,
      )
    }
  }
  return result
}

export default function api(query: Query) {
  return new Promise<Data>((resolve, reject) => {
    setTimeout(() => {
      try {
        resolve(filterData(query, data))
      } catch (error) {
        reject(error)
      }
    }, 500)
  })
}
