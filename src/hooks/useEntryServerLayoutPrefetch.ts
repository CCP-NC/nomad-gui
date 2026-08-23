import {useQueryClient} from '@tanstack/react-query'
import {useCallback, useEffect, useRef} from 'react'

import {getEntryWithServerLayoutOptions} from '../api/queries'
import useApi from '../api/useApi'
import config from '../config'

/** Keep table navigation ahead of the user's click without fetching every row. */
export const ENTRY_SERVER_LAYOUT_PREFETCH_DELAY = 150

type Timer = ReturnType<typeof setTimeout>

export default function useEntryServerLayoutPrefetch() {
  const api = useApi()
  const queryClient = useQueryClient()
  const timers = useRef(new Map<string, Timer>())

  const cancelEntryPrefetch = useCallback((entryId: string) => {
    const timer = timers.current.get(entryId)
    if (timer === undefined) return

    clearTimeout(timer)
    timers.current.delete(entryId)
  }, [])

  const prefetchEntry = useCallback(
    (entryId?: string) => {
      if (
        !config.ui?.entry?.server_layouts ||
        !entryId ||
        timers.current.has(entryId)
      ) {
        return
      }

      const query = getEntryWithServerLayoutOptions(api, entryId)
      if (
        queryClient.getQueryState(query.queryKey)?.fetchStatus === 'fetching'
      ) {
        return
      }

      const timer = setTimeout(() => {
        timers.current.delete(entryId)
        queryClient
          .prefetchQuery(
            getEntryWithServerLayoutOptions(api, entryId, {noLoading: true}),
          )
          .catch(() => {
            // Prefetch failures are reported when the user navigates.
          })
      }, ENTRY_SERVER_LAYOUT_PREFETCH_DELAY)
      timers.current.set(entryId, timer)
    },
    [api, queryClient],
  )

  useEffect(() => {
    return () => {
      for (const timer of timers.current.values()) {
        clearTimeout(timer)
      }
      timers.current.clear()
    }
  }, [])

  return {cancelEntryPrefetch, prefetchEntry}
}
