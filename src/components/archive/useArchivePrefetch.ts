import {useQueryClient} from '@tanstack/react-query'
import {useCallback, useEffect, useRef} from 'react'

import {getArchiveOptions} from '../../api/queries'
import useApi from '../../api/useApi'

/**
 * Delay archive prefetches until the pointer or keyboard focus indicates real
 * intent. This avoids fetching every item the pointer briefly crosses while
 * keeping navigation ahead of the user's click.
 */
export const ARCHIVE_PREFETCH_DELAY = 150

type Timer = ReturnType<typeof setTimeout>

export default function useArchivePrefetch(entryId?: string) {
  const api = useApi()
  const queryClient = useQueryClient()
  const timers = useRef(new Map<string, Timer>())

  const cancelArchivePrefetch = useCallback((path: string) => {
    const timer = timers.current.get(path)
    if (timer === undefined) return

    clearTimeout(timer)
    timers.current.delete(path)
  }, [])

  const prefetchArchive = useCallback(
    (path: string) => {
      if (!entryId || timers.current.has(path)) return

      const queryKey = getArchiveOptions(api, entryId, path).queryKey
      const queryState = queryClient.getQueryState(queryKey)
      if (queryState?.fetchStatus === 'fetching') {
        return
      }

      const timer = setTimeout(() => {
        timers.current.delete(path)
        void queryClient
          .prefetchQuery(
            getArchiveOptions(api, entryId, path, {noLoading: true}),
          )
          .catch(() => {
            // Prefetch failures are reported when the user navigates.
          })
      }, ARCHIVE_PREFETCH_DELAY)
      timers.current.set(path, timer)
    },
    [api, entryId, queryClient],
  )

  useEffect(() => {
    return () => {
      for (const timer of timers.current.values()) {
        clearTimeout(timer)
      }
      timers.current.clear()
    }
  }, [entryId])

  return {cancelArchivePrefetch, prefetchArchive}
}
