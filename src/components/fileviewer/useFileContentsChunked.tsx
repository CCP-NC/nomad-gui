import {useCallback, useEffect, useRef, useState} from 'react'

import useApi from '../../api/useApi'
import {getFileErrorMessage} from './fileErrors'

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
    if (!file || !api || !hasMoreRef.current || inFlightRef.current) return

    inFlightRef.current = true
    setLoading(true)
    setError(null)

    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller

    const relativeUrl = `${file}?offset=${offsetRef.current}&length=${chunkSize}&decompress=true&ignore_mime_type=true`

    let outcome: {nBytes: number; chunkText: string} | {error: unknown}
    try {
      outcome = await api
        .get<Blob>(
          relativeUrl,
          {
            responseType: 'blob',
            signal: controller.signal,
          },
          {
            noLoading: true,
          },
        )
        .then(async (blob) => ({
          nBytes: blob?.size ?? 0,
          chunkText: (await blob?.text()) ?? '',
        }))
        .catch((error: unknown) => ({error}))
    } catch (error: unknown) {
      outcome = {error}
    }

    if ('error' in outcome) {
      const {error} = outcome
      const name =
        error && typeof error === 'object' && 'name' in error
          ? (error as {name?: string}).name
          : undefined

      const isAbort =
        name === 'AbortError' ||
        name === 'CanceledError' ||
        name === 'CancelError'

      if (!isAbort) {
        // The message is surfaced next to the content, not inside it, so that
        // a failure never looks like part of the file.
        setError(getFileErrorMessage(error))
        setHasMore(false)
        hasMoreRef.current = false
      }
    } else {
      const {nBytes, chunkText} = outcome

      setText((prev) => prev + chunkText)

      const more = nBytes === chunkSize
      setHasMore(more)
      hasMoreRef.current = more

      if (nBytes) {
        offsetRef.current += nBytes
      }
    }

    setLoading(false)
    inFlightRef.current = false
  }, [api, file, chunkSize])

  useEffect(() => {
    if (!file || !api) {
      reset()
      return
    }

    reset()
    void loadMore()

    // abort in-flight request when file changes again or when unmounting
    return () => {
      controllerRef.current?.abort()
    }
  }, [api, file, loadMore, reset])

  return {text, loading, hasMore, error, loadMore, reset}
}
