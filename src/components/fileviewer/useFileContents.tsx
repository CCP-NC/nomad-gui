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
    if (!file) return // Avoid fetching if file path is empty

    const controller = new AbortController()
    const {signal} = controller

    const getData = async () => {
      setLoading(true)
      try {
        const axiosConfig =
          responseMethod === 'blob'
            ? {responseType: 'blob' as const, signal}
            : {responseType: 'text' as const, signal}

        const result = await api.get<T>(file, axiosConfig, {noLoading: true})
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
