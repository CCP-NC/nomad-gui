import {useCallback, useMemo} from 'react'

import {useUserStorage} from './useUserStorage'

/**
 * Manage a list of pinned item IDs in user storage.
 *
 * Returns `[pinnedIds, togglePin]` where `pinnedIds` is always a
 * (possibly empty) string array and `togglePin(id)` adds or removes
 * the given id.
 */
export function useUserStoragePinned(
  path: string,
): [pinnedIds: string[], togglePin: (id: string) => void] {
  const [raw, set] = useUserStorage<string[]>(path)

  const pinnedIds = useMemo(() => raw ?? [], [raw])

  const togglePin = useCallback(
    (id: string) => {
      set((prev) => {
        const arr = prev ?? []
        const index = arr.indexOf(id)
        return index >= 0
          ? [...arr.slice(0, index), ...arr.slice(index + 1)]
          : [...arr, id]
      })
    },
    [set],
  )

  return [pinnedIds, togglePin]
}
