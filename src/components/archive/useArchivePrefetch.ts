import {useQueryClient} from '@tanstack/react-query'
import {useCallback} from 'react'

import {getArchiveOptions} from '../../api/queries'
import useApi from '../../api/useApi'
import useIntentPrefetch from '../../hooks/useIntentPrefetch'

/**
 * Prefetches archive sections once the pointer or keyboard focus indicates
 * real intent. This avoids fetching every item the pointer briefly crosses
 * while keeping navigation ahead of the user's click.
 */
export default function useArchivePrefetch(entryId?: string) {
  const api = useApi()
  const queryClient = useQueryClient()

  const prefetch = useCallback(
    async (path: string) => {
      if (!entryId) return
      await queryClient.prefetchQuery(
        getArchiveOptions(api, entryId, path, {noLoading: true}),
      )
    },
    [api, entryId, queryClient],
  )
  const {startPrefetch, cancelPrefetch} = useIntentPrefetch(prefetch)

  return {cancelArchivePrefetch: cancelPrefetch, prefetchArchive: startPrefetch}
}
