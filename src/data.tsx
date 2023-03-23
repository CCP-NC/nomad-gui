import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import {useRoute} from './routing'

function createEntry(id: string) {
  return {
    entry_id: id,
    entry_name: `Upload for ${id}`,
  }
}

function createUpload(id: string, entries: number) {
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

export function useExampleData(): object {
  return data
}

interface Entity {
  createFilter(filter: Filter, params: object): Filter
  getData(data: JSONObject | null, params: object): JSONObject | null
}

export const EntryEntity: Entity = {
  createFilter: (filter, params: {uploadId?: string; entryId?: string}) => {
    const {uploadId, entryId} = params
    if (!entryId) {
      throw Error('Entry requires entryId')
    }
    const entriesFilter = {
      entries: {
        [entryId]: filter,
      },
    }
    if (uploadId) {
      return {
        uploads: {
          [uploadId]: entriesFilter,
        },
      }
    }
    return entriesFilter
  },
  getData: (
    data,
    params: {uploadId?: string; entryId?: string},
  ): EntryData | null => {
    if (!data) {
      return data
    }
    const {uploadId, entryId} = params
    if (uploadId && data.uploads) {
      data = (data.uploads as JSONObject)[uploadId] as JSONObject
    }

    if (entryId && data.entries) {
      data = (data.entries as JSONObject)[entryId] as JSONObject
    }

    return data as EntryData
  },
}

export const UploadEntity: Entity = {
  createFilter: (filter, params: {uploadId?: string}) => {
    const {uploadId} = params
    if (!uploadId) {
      throw Error('Upload requires uploadId')
    }
    return {
      uploads: {[uploadId]: filter},
    }
  },
  getData: (data, params: {uploadId?: string}): UploadData | null => {
    if (!data) {
      return data
    }
    const {uploadId} = params
    if (uploadId && data.uploads) {
      data = (data.uploads as JSONObject)[uploadId] as JSONObject
    }

    return data as UploadData
  },
}

export type JSONValue =
  | string
  | number
  | boolean
  | JSONObject
  | Array<JSONValue>
export type JSONObject = {[key: string]: JSONValue}
export type Filter = JSONObject
export type Data = JSONObject

/**
 * Merges source into target, returns the modified source object. Creates new objects,
 * if an object needs to change.
 */
export function mergeFilter(target: Filter, source: Filter): Filter {
  return mergeFilterValues(target, source) as Filter
}

function mergeFilterValues(target: JSONValue, source: JSONValue): JSONValue {
  // TODO create clones if inner values are different
  // TODO merge arrays that have objects with ids
  if (Array.isArray(source)) {
    if (!target) {
      target = [] as JSONValue[]
    }
    if (!Array.isArray(target)) {
      throw Error('Target is incompatible with source.')
    }
    if (source.length !== target.length) {
      throw Error('Target is incompatible with source.')
    }
    const targetArray = target as JSONValue[]
    source.forEach((item, index) => {
      targetArray[index] = mergeFilterValues(targetArray[index], source[index])
    })
    return target
  } else if (typeof source === 'object') {
    if (!target) {
      target = {}
    }
    if (!(typeof target === 'object' && !Array.isArray(target))) {
      throw Error('Target is incompatible with source.')
    }
    const targetObject = target as JSONObject
    Object.keys(source).forEach((key) => {
      targetObject[key] = mergeFilterValues(targetObject[key], source[key])
    })
    return target
  } else {
    return source
  }
}

export async function simulateApi(request: Filter): Promise<Data> {
  return new Promise<Data>((resolve) => {
    console.log('API', request)
    resolve(updateFiltered(data, {}, request))
  })
}

function updateFilteredValue(
  source: JSONValue,
  target: JSONValue,
  filter: JSONValue,
): JSONValue | null {
  // TODO create clones if inner values are different
  // TODO deal with array filters
  if (typeof filter === 'object' && !Array.isArray(filter)) {
    if (!source) {
      return null
    }
    if (!(typeof source === 'object' && !Array.isArray(source))) {
      throw Error('Source is incompatible with filter')
    }
    target = target || {}
    if (!(typeof target === 'object' && !Array.isArray(target))) {
      throw Error('Target is incompatible with filter')
    }

    const sourceObject = source as JSONObject
    const targetObject = target as JSONObject
    Object.keys(filter).forEach((key) => {
      const updatedValue = updateFilteredValue(
        sourceObject[key],
        targetObject[key],
        filter[key],
      )
      if (updatedValue) {
        targetObject[key] = updatedValue
      }
    })

    return target
  }

  return source
}

/**
 * Updates target with source based on the given filter. Returns the updated
 * target.
 */
export function updateFiltered(
  source: Data,
  target: Data,
  filter: Filter,
): Data {
  return updateFilteredValue(source, target, filter) as Data
}

interface ContextValue {
  data: Data | null
  setSubscriptions: React.Dispatch<React.SetStateAction<Filter[]>>
}

const context = createContext<ContextValue>({
  data: {},
  setSubscriptions: () => {
    throw Error('NotImplemented')
  },
})

interface SubscribeFn {
  (filter: Filter): void
}

export function useData(filter?: Filter): [Data | null, SubscribeFn] {
  const {data, setSubscriptions} = useContext(context)
  const subscribe = useCallback(
    (filter: Filter) => {
      setSubscriptions((subscriptions) => {
        const oldIndex = subscriptions.indexOf(filter)

        if (oldIndex === -1) {
          return [...subscriptions, filter]
        }

        if (subscriptions[oldIndex] === filter) {
          return subscriptions
        }

        return [
          ...subscriptions.slice(0, oldIndex),
          filter,
          ...subscriptions.slice(oldIndex + 1),
        ]
      })
    },
    [setSubscriptions],
  )

  useEffect(() => {
    if (filter) {
      subscribe(filter)
    }
  }, [subscribe, filter])

  return [data, subscribe]
}

export function useRouteData(
  entity: Entity,
  filter?: Filter,
): [Data | null, SubscribeFn] {
  const routeData = useRoute()
  const [data, subscribe] = useData()
  const finalSubscribe = useCallback(
    (filter: Filter) => {
      const finalFilter = entity.createFilter(filter, routeData)
      return subscribe(finalFilter)
    },
    [subscribe, routeData, entity],
  )

  useEffect(() => {
    if (filter) {
      finalSubscribe(filter)
    }
  }, [finalSubscribe, filter])

  const finalData = useMemo(
    () => entity.getData(data, routeData),
    [data, routeData, entity],
  )

  return [finalData, finalSubscribe]
}

interface UploadData extends JSONObject {
  upload_name: string
  upload_id: string
  entries: {[key: string]: EntryData}
}

interface EntryData extends JSONObject {
  entry_name: string
  entry_id: string
}

export function useUpload(filter?: Filter): UploadData | null {
  const combinedFilter = useMemo(() => {
    return {
      upload_id: '*',
      upload_name: '*',
      ...filter,
    }
  }, [filter])
  const [data] = useRouteData(UploadEntity, combinedFilter)
  return data as UploadData | null
}

export function useEntry(filter?: Filter): EntryData | null {
  const combinedFilter = useMemo(() => {
    return {
      entry_id: '*',
      entry_name: '*',
      ...filter,
    }
  }, [filter])
  const [data] = useRouteData(UploadEntity, combinedFilter)
  return data as EntryData | null
}

export default function DataProvider({children}: {children?: React.ReactNode}) {
  const [subscriptions, setSubscriptions] = useState<Filter[]>([])
  const [data, setData] = useState<Data | null>(null)

  const value = useMemo(() => {
    return {
      data,
      setSubscriptions,
    }
  }, [data, setSubscriptions])

  const request = useMemo(() => {
    const request = subscriptions.reduce(
      (current, item) => mergeFilter(current, item),
      {},
    )
    return request
  }, [subscriptions])

  useEffect(() => {
    async function callApi() {
      if (Object.is(request, {})) {
        return
      }
      const response = await simulateApi(request)
      setData(response)
    }
    callApi()
  }, [request, setData])

  return <context.Provider value={value}>{children}</context.Provider>
}
