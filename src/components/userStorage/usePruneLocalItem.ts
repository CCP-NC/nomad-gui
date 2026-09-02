import {useCallback} from 'react'

import {useUserStoragePinned} from './useUserStoragePinned'
import useRecent from './useUserStorageRecent'

/**
 * Remove a resource from the local pinned list and recents by id.
 *
 * Safe to call when the id is not present. No-ops when signed out. Other
 * pin types can reuse this with their own storage paths.
 */
export function usePruneLocalItem(pinnedPath: string, recentPath: string) {
  const [, , , , removePinned] = useUserStoragePinned(pinnedPath)
  const {remove: removeRecent} = useRecent(recentPath)

  return useCallback(
    (id: string) => {
      removePinned(id)
      removeRecent(id)
    },
    [removePinned, removeRecent],
  )
}
