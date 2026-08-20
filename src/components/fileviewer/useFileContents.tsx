import {useEffect, useState} from 'react'

import useApi from '../../api/useApi'

type File = string | null

type UseFileContents<T> = {
  data: T | null
  loading: boolean
  error: Error | null
}

type ResponseMethod = 'text' | 'blob'

export default useFileContentsText // default to text for backward compatibility

export function useFileContentsText(file: File): UseFileContents<string> {
  return useFileContentsBase<string>(file, 'text')
}

export function useFileContentsBlob(file: File): UseFileContents<Blob> {
  return useFileContentsBase<Blob>(file, 'blob')
}

export function useFileContentsBase<T>(
  file: File,
  responseMethod: ResponseMethod,
): UseFileContents<T> {
  const api = useApi()
  const [data, setData] = useState<UseFileContents<T>['data']>(null)
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    if (!file || !api) return // Avoid fetching if file path is empty or api is not available

    const controller = new AbortController()
    const {signal} = controller

    const getData = async () => {
      setLoading(true)
      setError(null)
      try {
        let result: T | null = null

        if (responseMethod === 'blob') {
          const response = await api.stream(file, {
            signal,
            headers: {
              Accept:
                'application/pdf,application/octet-stream;q=0.9,*/*;q=0.8',
            },
          })

          if (!response.ok) {
            throw new Error(`Failed to fetch file (${response.status})`)
          }

          result = (await response.blob()) as T
        } else {
          const axiosConfig = {responseType: 'text' as const, signal}
          result = await api.get<T>(file, axiosConfig, {noLoading: true})
        }

        setData(result ?? null)
      } catch (err) {
        if (
          !(err instanceof Error && err.name === 'CanceledError') &&
          !(err instanceof Error && err.name === 'AbortError')
        ) {
          // eslint-disable-next-line no-console
          console.error(err)
          setError(err instanceof Error ? err : new Error(String(err)))
        }
      } finally {
        setLoading(false)
      }
    }

    getData()
    return () => controller.abort()
  }, [api, file, responseMethod])

  return {data, loading, error}
}
