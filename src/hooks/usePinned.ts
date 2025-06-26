import {useCallback} from 'react'

import useStorage from './useStorage'

/**
 * Store pinned items ids in a 'pinned-'namespace within 'global' storage.
 */
export default function usePinned(
  namespace: string,
): [pinned: string[], togglePinned: (id: string) => boolean] {
  const storageKey = `pinned-${namespace}`
  const [pinned = [], setPinned] = useStorage<string[]>('global', storageKey)

  const togglePinned = useCallback(
    (id: string): boolean => {
      const index = pinned.indexOf(id)
      if (index >= 0) {
        setPinned([...pinned.slice(0, index), ...pinned.slice(index + 1)])
        return false
      } else {
        setPinned([...pinned, id])
        return true
      }
    },
    [pinned, setPinned],
  )

  return [pinned, togglePinned]
}
