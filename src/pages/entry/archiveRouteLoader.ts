import {getArchiveOptions} from '../../api/queries'
import {queryKeys} from '../../api/queryKeys'
import type {RouterContext} from '../../routes/__root'

function isCancelled(error: unknown) {
  return (
    (error as {name?: string})?.name === 'CanceledError' ||
    (error as {code?: string})?.code === 'ERR_CANCELED' ||
    (error as {message?: string})?.message === 'Request aborted'
  )
}

/**
 * Loads the data of an archive route: one request loads the displayed section
 * and, along the path, the structure shown by the archive tree. When the
 * archive of an entry is opened for the first time, the request is awaited, so
 * that the first render already shows the final layout. Afterwards, it is only
 * prefetched: the tree keeps showing its data while the new section loads, and
 * navigating within the archive is never blocked.
 */
export async function loadArchiveRoute(
  {queryClient, api}: RouterContext,
  entryId: string,
  path: string | undefined,
  {alwaysAwaitSection = false}: {alwaysAwaitSection?: boolean} = {},
) {
  const archiveOptions = getArchiveOptions(api, entryId, path)
  const isColdLoad =
    queryClient.getQueriesData({
      queryKey: queryKeys.archive.entry(entryId),
    }).length === 0

  try {
    if (isColdLoad || alwaysAwaitSection) {
      await queryClient.ensureQueryData(archiveOptions)
    } else {
      await queryClient.prefetchQuery(archiveOptions)
    }
  } catch (error) {
    if (!isCancelled(error)) throw error
  }
  return null
}
