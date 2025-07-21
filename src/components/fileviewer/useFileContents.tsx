import {useEffect, useState} from 'react'

import useAuth from '../../hooks/useAuth'

type File = string | null

type UseFileContents<T> = {
  data: T | null
  loading: boolean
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
  const {user} = useAuth()
  const [data, setData] = useState<UseFileContents<T>['data']>(null)
  const [loading, setLoading] = useState<boolean>(false)

  useEffect(() => {
    if (!file) return // Avoid fetching if file path is empty

    const controller = new AbortController()
    const {signal} = controller

    const headers: HeadersInit | undefined = user?.access_token
      ? {
          Authorization: `Bearer ${user.access_token}`,
        }
      : undefined

    const getData = async () => {
      setLoading(true)
      try {
        const response = await fetch(file, {signal, headers})
        const responseData = await response[responseMethod]()
        setData(responseData as T)
      } catch (error) {
        if (error instanceof Error) {
          if (error?.name !== 'AbortError') {
            // eslint-disable-next-line no-console
            console.error(error)
          }
        }
      } finally {
        setLoading(false)
      }
    }

    getData()

    return () => {
      controller.abort()
    }
  }, [file, user, responseMethod])

  return {data, loading}
}
