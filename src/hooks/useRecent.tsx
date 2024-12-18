import {useCallback, useEffect} from 'react'

import useStorage, {Scope} from './useStorage'

function useSortedStorage<T>(
  scope: Scope,
  key: string,
  compareFn: (a: T[keyof T], b: T[keyof T]) => number,
): [value: T, set: (value: T) => void, reset: () => void] {
  const [storage, setStorage, reset] = useStorage<T>(scope, key)

  const set = useCallback(
    (value: T) => {
      const storageList = Object.entries(value as object)
      storageList.sort((a, b) => compareFn(a[1], b[1]))
      const sortedStorage = Object.fromEntries(storageList)
      setStorage(sortedStorage as T)
    },
    [setStorage, compareFn],
  )

  return [storage, set, reset]
}

type WithTime<T> = {
  [key: string | number]: {
    timestamp: number
    value: T
  }
}

export default function useRecent<T>(
  scope: Scope,
  key: string,
  append?: {[key: string]: T},
): {
  add: (key: string, value: T) => void
  recent: (n: number) => T[]
  remove: (key: string) => void
  reset: () => void
} {
  // TODO This temporary disabling return statement should be removed once this
  // issue is fixed: https://gitlab.mpcdf.mpg.de/nomad-lab/nomad-gui/-/issues/59
  return {
    add: () => {},
    recent: () => [],
    remove: () => {},
    reset: () => {},
  }

  const [recentStorage, setStorage, reset] = useSortedStorage<WithTime<T>>(
    scope,
    key,
    (a, b) => b.timestamp - a.timestamp,
  )

  const recent = useCallback(
    (n: number) => {
      if (!recentStorage) return []
      const allRecent = Object.values(recentStorage).map(
        (recent) => recent.value,
      ) as T[]
      return allRecent.slice(0, n)
    },
    [recentStorage],
  )

  const add = useCallback(
    (itemKey: string, value: T) => {
      const currentDate = new Date()
      const timestamp = currentDate.getTime()
      const newAct = {timestamp: timestamp, value: value}
      const updatedRecent = {...recentStorage, [itemKey]: newAct}
      setStorage(updatedRecent)
    },
    [recentStorage, setStorage],
  )

  const remove = useCallback(
    (key: string) => {
      if (key in recentStorage) {
        delete recentStorage[key]
        setStorage(recentStorage)
      }
    },
    [recentStorage, setStorage],
  )

  useEffect(() => {
    if (append) {
      Object.entries(append).forEach(([key, value]) => add(key, value))
    }
  }, [add, append])

  return {add, recent, remove, reset}
}
