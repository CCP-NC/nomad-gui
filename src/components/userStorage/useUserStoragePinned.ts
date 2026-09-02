import {useCallback, useMemo} from 'react'

import {useUserStorage} from './useUserStorage'

const MAX_PINNED_ITEMS = 100

export type PinnedPage = {
  /**
   * A unique identifier of the page.
   */
  id: string
  /**
   * The label of the page, will be shown to the user.
   */
  label: string
  /**
   * The path of the page for navigation.
   */
  path: string
}

/**
 * Manage a list of pinned item IDs in user storage.
 *
 * Returns `[pinnedItems, togglePin, setItems, enabled, removeById]`. When the
 * user is not signed in, `pinnedItems` is an empty array, the mutators are
 * no-ops, and `enabled` is `false`.
 *
 * @param path - The storage path for the pinned items
 */
export function useUserStoragePinned<T extends {id: string} = PinnedPage>(
  path: string,
): [
  pinnedItems: T[],
  togglePin: (pinnedItem: T) => void,
  setItems: (items: T[]) => void,
  enabled: boolean,
  removeById: (id: string) => void,
] {
  'use no memo'

  const [raw, set, , enabled] = useUserStorage<T[]>(path)
  const pinnedItems = useMemo(() => (raw ?? []) as T[], [raw])

  const togglePin = useCallback(
    (pinnedItem: T) => {
      set((prev) => {
        const arr = prev ?? []
        const index = arr.findIndex((item) => item.id === pinnedItem.id)
        if (index >= 0) {
          return [...arr.slice(0, index), ...arr.slice(index + 1)]
        }
        // Enforce max slots when adding
        if (MAX_PINNED_ITEMS !== undefined && arr.length >= MAX_PINNED_ITEMS) {
          return arr
        }
        return [...arr, pinnedItem]
      })
    },
    [set],
  )

  const setItems = useCallback(
    (items: T[]) => {
      set(items)
    },
    [set],
  )

  const removeById = useCallback(
    (id: string) => {
      set((prev) => {
        const arr = prev ?? []
        const index = arr.findIndex((item) => item.id === id)
        if (index < 0) {
          return arr
        }
        return [...arr.slice(0, index), ...arr.slice(index + 1)]
      })
    },
    [set],
  )

  return [pinnedItems, togglePin, setItems, enabled, removeById]
}
