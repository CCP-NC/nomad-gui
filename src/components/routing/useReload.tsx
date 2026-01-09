import {useQueryClient} from '@tanstack/react-query'
import {useRouter} from '@tanstack/react-router'
import {useCallback} from 'react'

/**
 * Hook to reload the current route.
 *
 * Router's `invalidate()` re-runs loaders, but `ensureQueryData` in loaders
 * only refetches if the cache is stale. By invalidating queries first,
 * we ensure the loader will actually fetch fresh data.
 *
 * If a a queryKey is given, only the matching queries (those that start with the given
 * list) are invalidated, not all queries.
 */
export function useReload() {
  const router = useRouter()
  const queryClient = useQueryClient()

  const reload = useCallback(
    (queryKey?: unknown[]) => {
      queryClient.invalidateQueries({queryKey})
      router.invalidate()
    },
    [router, queryClient],
  )

  return reload
}
