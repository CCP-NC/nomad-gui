import {Params} from 'wouter'
import {BaseRoute, RouteMatch} from '../hooks/useRoute'
import {JSONObject} from './utils'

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
  query?: (params: Params) => [string, JSONObject]
}

declare module '../hooks/useRoute' {
  interface Register {
    route: Route
  }
}

export async function routerLoader(match: RouteMatch[]) {
  const query = {} as JSONObject
  match.reduce((query, match) => {
    const [key, next] = match.route.query
      ? match.route.query(match.params)
      : [match.path, {}]
    if (key === '') {
      return query
    }
    query[key] = next
    return next
  }, query)

  if (Object.keys(query).length === 0) {
    // TODO this is not good enough. Somehow the router should be informed
    // that we do not need to use loader and update immediately without
    // render. With this there will be no API call, but still two renders
    // because it will still go through useEffects.
    return match.map((match) => ({}))
  }
  const data = await api(query)

  let current = data
  const result = match.map((match) => {
    const [key] = match.route.query
      ? match.route.query(match.params)
      : [match.path]
    if (match.route.query) {
    }
    if (key !== '') {
      current = current[key] as JSONObject
    }
    return current
  })

  console.log('api', query)
  return result
}

function createEntry(id: string): Entry {
  return {
    entry_id: id,
    entry_name: `Entry for ${id}`,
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
  return new Promise<Data>((resolve) => {
    setTimeout(() => {
      resolve(filterData(query, data))
    }, 500)
  })
}
