import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import {useRoute} from '../routing'
import useExampleData from './useExampleData'
import {Data, Filter, mergeFilter, updateFiltered} from './utils'
import {Entity} from './entities'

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

export default function DataProvider({children}: {children?: React.ReactNode}) {
  const [subscriptions, setSubscriptions] = useState<Filter[]>([])
  const [data, setData] = useState<Data | null>(null)
  const exampleData = useExampleData()

  const simulateApi = useCallback(
    (request: Filter): Promise<Data> => {
      return new Promise<Data>((resolve) => {
        console.log('API', request)
        resolve(updateFiltered(exampleData, {}, request))
      })
    },
    [exampleData],
  )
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
  }, [request, setData, simulateApi])

  return <context.Provider value={value}>{children}</context.Provider>
}
