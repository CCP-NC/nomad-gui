import {useCallback, useEffect, useRef, useState} from 'react'

import useApi from '../../hooks/useApi'

export type UseChunkedText = {
  text: string
  loading: boolean
  hasMore: boolean
  error: string | null
  loadMore: () => Promise<void>
  reset: () => void
}

export function useFileContentsChunked(
  file: string | null,
  chunkSize: number | undefined,
): UseChunkedText {
  const api = useApi()

  const [text, setText] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [hasMore, setHasMore] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const offsetRef = useRef(0)
  const inFlightRef = useRef(false)
  const controllerRef = useRef<AbortController | null>(null)
  const hasMoreRef = useRef(true) // mirror of hasMore, but mutable without causing re-renders

  const reset = useCallback(() => {
    controllerRef.current?.abort()

    offsetRef.current = 0
    inFlightRef.current = false
    hasMoreRef.current = true

    setText('')
    setHasMore(true)
    setError(null)
    setLoading(false)
  }, [])

  const loadMore = useCallback(async () => {
    if (!file || !hasMoreRef.current || inFlightRef.current) return

    inFlightRef.current = true
    setLoading(true)
    setError(null)

    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller

    try {
      const urlObj = new URL(file)
      urlObj.searchParams.set('offset', String(offsetRef.current))
      urlObj.searchParams.set('length', String(chunkSize))
      urlObj.searchParams.set('decompress', 'true')
      urlObj.searchParams.set('ignore_mime_type', 'true')

      const blob = await api?.get<Blob>(
        urlObj.toString(),
        {
          responseType: 'blob',
          signal: controller.signal,
        },
        {
          noLoading: true,
        },
      )

      const nBytes = blob?.size ?? 0
      const chunkText = (await blob?.text()) ?? ''

      setText((prev) => prev + chunkText)

      const more = nBytes === chunkSize
      setHasMore(more)
      hasMoreRef.current = more

      if (nBytes) {
        offsetRef.current += nBytes
      }
    } catch (e) {
      const name =
        e && typeof e === 'object' && 'name' in e
          ? (e as {name?: string}).name
          : undefined

      const isAbort =
        name === 'AbortError' ||
        name === 'CanceledError' ||
        name === 'CancelError'

      if (!isAbort) {
        const message =
          e instanceof Error ? e.message : 'Unknown error while loading file'
        setError(message)
        setText((prev) => (prev || '') + '\n\nERROR - COULD NOT READ FILE!')
        setHasMore(false)
        hasMoreRef.current = false
      }
    } finally {
      setLoading(false)
      inFlightRef.current = false
    }
  }, [api, file, chunkSize])

  useEffect(() => {
    if (!file) {
      reset()
      return
    }

    reset()
    loadMore()

    // abort in-flight request when file changes again or when unmounting
    return () => {
      controllerRef.current?.abort()
    }
  }, [file, loadMore, reset])

  return {text, loading, hasMore, error, loadMore, reset}
}
