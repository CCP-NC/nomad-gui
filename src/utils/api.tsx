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
