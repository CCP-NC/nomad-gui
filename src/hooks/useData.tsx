import {useMemo, useRef, useState} from 'react'
import {useEffect} from 'react'
import {JSONObject} from '../utils/utils'
import api, {createQueryForRoute, getQueryDataForRoute} from '../utils/api'
import {useRoute} from './useRoute'

export default function useData(query: JSONObject) {
  const queryRef = useRef<JSONObject | undefined>(query)
  queryRef.current = query
  const [data, setData] = useState<JSONObject | undefined>()
  useEffect(() => {
    const fetch = async () => {
      queryRef.current = query
      const result = await api(query)
      if (queryRef.current === query) {
        setData(result)
      }
    }
    fetch()
    return () => {
      queryRef.current = undefined
    }
  }, [queryRef, setData, query])

  return data
}

export function useDataForRoute(query: JSONObject) {
  const {match} = useRoute()
  const fullQuery = useMemo(() => {
    return createQueryForRoute(match, (current) => {
      if (current === match[match.length - 1]) {
        return query
      }
    })
  }, [match, query])
  const data = useData(fullQuery)

  if (data) {
    return getQueryDataForRoute(match, data)[match.length - 1]
  }

  return data
}
