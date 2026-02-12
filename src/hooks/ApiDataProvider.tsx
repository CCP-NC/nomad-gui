import {PropsWithChildren, useEffect, useState} from 'react'

import {RequestBody} from '../api/ApiContext'
import useApi from '../api/useApi'
import {ApiData, ApiDataContext} from './ApiDataContext'

type ApiDataProviderProps = PropsWithChildren<{
  entryId: string
  required?: RequestBody
}>

export function ApiDataProvider({
  children,
  entryId,
  required,
}: ApiDataProviderProps) {
  const [apiData, setApiData] = useState<ApiData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const api = useApi()

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const data = await api?.post(
          `/entries/${entryId}/archive/query`,
          required,
          {returnRequest: true},
        )
        setApiData(data as ApiData)
      } catch (err) {
        setError(err as Error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [api, entryId, required])

  if (loading || error) {
    return
  }

  return (
    <ApiDataContext.Provider value={apiData}>
      {children}
    </ApiDataContext.Provider>
  )
}
