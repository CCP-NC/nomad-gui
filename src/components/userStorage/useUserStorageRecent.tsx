import {useCallback, useEffect, useMemo} from 'react'

import {useUserStorage} from './useUserStorage'

function useSortedStorage<T>(
  path: string,
  compareFn: (a: T[keyof T], b: T[keyof T]) => number,
): [
  value: T | undefined,
  set: (value: T | ((value: T | undefined) => T)) => void,
  reset: () => void,
  enabled: boolean,
] {
  const [storage, setStorage, reset, enabled] = useUserStorage<T>(path)

  const set = useCallback(
    (value: T | ((value: T | undefined) => T)) => {
      const update = (value: T) => {
        const storageList = Object.entries(value as object)
        storageList.sort((a, b) => compareFn(a[1], b[1]))
        return Object.fromEntries(storageList) as T
      }
      if (typeof value !== 'function') {
        setStorage(update(value))
      } else {
        setStorage((prev) =>
          update((value as (value: T | undefined) => T)(prev)),
        )
      }
    },
    [setStorage, compareFn],
  )

  return [storage, set, reset, enabled]
}

type WithTime<T> = {
  [key: string | number]: {
    timestamp: number
    value: T
  }
}

const MAX_RECENT_ITEMS = 100

export default function useUserStorageRecent<T>(
  path: string,
  maxSlots: number = 10,
  append?: {[key: string]: T},
): {
  add: (key: string, value: T) => void
  recent: T[]
  remove: (key: string) => void
  reset: () => void
  enabled: boolean
} {
  'use no memo'

  const [recentStorage, setStorage, reset, enabled] = useSortedStorage<
    WithTime<T>
  >(
    path,
    useCallback((a, b) => b.timestamp - a.timestamp, []),
  )

  const recent = useMemo(() => {
    if (!recentStorage) return []
    const allRecent = Object.values(recentStorage).map(
      (recent) => recent.value,
    ) as T[]
    return maxSlots !== undefined ? allRecent.slice(0, maxSlots) : allRecent
  }, [recentStorage, maxSlots])

  const add = useCallback(
    (itemKey: string, value: T) => {
      const currentDate = new Date()
      const timestamp = currentDate.getTime()
      const newAct = {timestamp: timestamp, value: value}
      setStorage((recentStorage) => {
        const updated = {...(recentStorage ?? {}), [itemKey]: newAct}
        const entries = Object.entries(updated)
        if (entries.length > MAX_RECENT_ITEMS) {
          entries.sort(([, a], [, b]) => b.timestamp - a.timestamp)
          return Object.fromEntries(
            entries.slice(0, MAX_RECENT_ITEMS),
          ) as typeof updated
        }
        return updated
      })
    },
    [setStorage],
  )

  const remove = useCallback(
    (key: string) => {
      setStorage((recentStorage) => {
        const next = {...(recentStorage ?? {})}
        if (key in next) {
          delete next[key]
        }
        return next
      })
    },
    [setStorage],
  )

  useEffect(() => {
    if (append) {
      Object.entries(append).forEach(([key, value]) => add(key, value))
    }
  }, [add, append])

  return {add, recent, remove, reset, enabled}
}
