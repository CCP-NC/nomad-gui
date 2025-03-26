import {useEffect, useState} from 'react'

import useAuth from '../../hooks/useAuth'

export default function useFileContents(file: string | null) {
  const {user} = useAuth()
  const [data, setData] = useState<string | null>(null)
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
        const responseData = await response.text()
        setData(responseData)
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
  }, [file, user])

  return {data, loading}
}
