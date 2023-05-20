import {useEffect, useState} from 'react'
import * as _ from 'lodash'
import api, {Data, Query} from '../utils/api'

interface ApiResponse {
  data: Data | undefined
  queries: Query[]
}

export default function useApi(queries: Query[]): ApiResponse {
  const [apiResponse, setApiResponse] = useState<ApiResponse>({
    data: undefined,
    queries: [],
  })

  useEffect(() => {
    if (!queries.find((query) => Object.keys(query).length > 0)) {
      return
    }

    const query = {}
    queries.forEach((item) => _.merge(query, item))

    async function fetchData() {
      console.log('query api', query)
      const value = await api(query)
      setApiResponse({data: value, queries})
    }
    fetchData()
  }, [queries, setApiResponse])

  return apiResponse
}
