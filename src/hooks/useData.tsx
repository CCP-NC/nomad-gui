import {createContext, useCallback, useReducer} from 'react'
import {ReactNode} from 'react'
import {useMemo} from 'react'
import {useEffect} from 'react'
import {DependencyList} from 'react'
import {useContext} from 'react'
import useApi from './useApi'
import {Data, Query} from '../utils/api'

interface DataContextValue {
  subscribe: (q: Query) => void
  unsubscribe: (q: Query) => void
  getData: (q: Query) => Data | undefined
}

const dataContext = createContext<DataContextValue>({} as DataContextValue)

export default function useData(
  createQuery: () => Query,
  dependencies?: DependencyList,
): Data | undefined {
  const {subscribe, unsubscribe, getData} = useContext(dataContext)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const query = useMemo(createQuery, dependencies)

  useEffect(() => {
    subscribe(query)
    return () => {
      unsubscribe(query)
    }
  }, [query, subscribe, unsubscribe])

  return getData(query)
}

enum QueryActionType {
  subscribe = 'subscribe',
  unsubscribe = 'unsubscribe',
}

interface QueryAction {
  type: QueryActionType
  query: Query
}

interface QueriesState {
  queries: Query[]
  expanded: number
}

function queryReducer(state: QueriesState, action: QueryAction): QueriesState {
  const index = state.queries.indexOf(action.query)
  switch (action.type) {
    case QueryActionType.subscribe:
      if (index === -1) {
        return {
          queries: [...state.queries, action.query],
          expanded: state.expanded + 1,
        }
      } else {
        return state
      }
    case QueryActionType.unsubscribe:
      if (index === -1) {
        return state
      } else {
        return {
          queries: [
            ...state.queries.slice(0, index),
            ...state.queries.slice(index + 1),
          ],
          expanded: state.expanded,
        }
      }
    default:
      return state
  }
}

export function DataProvider({children}: {children: ReactNode}) {
  const [queries, queriesDispatch] = useReducer(queryReducer, {
    queries: [],
    expanded: 0,
  })

  const apiQueries = useMemo(() => {
    return queries.queries
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queries.expanded])

  const apiResponse = useApi(apiQueries)

  const subscribe = useCallback(
    (query: Query) => {
      queriesDispatch({
        type: QueryActionType.subscribe,
        query: query,
      })
    },
    [queriesDispatch],
  )

  const unsubscribe = useCallback(
    (query: Query) => {
      // ideally we would avoid the re-render (or at least the subsequent effect)
      // on pure query reductions.
      queriesDispatch({
        type: QueryActionType.unsubscribe,
        query: query,
      })
    },
    [queriesDispatch],
  )

  const getData = useCallback(
    (q: Query) => {
      if (apiResponse.queries.indexOf(q) !== -1) {
        return apiResponse.data
      }
      return undefined
    },
    [apiResponse],
  )

  const dataContextValue = useMemo(
    () => ({
      subscribe,
      unsubscribe,
      getData,
    }),
    [subscribe, unsubscribe, getData],
  )

  return (
    <dataContext.Provider value={dataContextValue}>
      {children}
    </dataContext.Provider>
  )
}
