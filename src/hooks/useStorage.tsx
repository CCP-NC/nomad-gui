import {useCallback} from 'react'

export type Scope = 'global' | 'upload' | 'entry'

type Storage = {
  [key in Scope]: {
    [key: string]: unknown
  }
}

function setUserStorage(key: string, storage: Storage) {
  localStorage.setItem(key, JSON.stringify(storage || {}))
}

export default function useStorage<T>(
  scope: Scope,
  key: string,
): [get: () => T, set: (value: T) => void, reset: () => void] {
  const currentUser = 'guest'

  const getStorage = useCallback(() => {
    const userStorageString = localStorage.getItem(currentUser)
    const userStorage = JSON.parse(userStorageString || '{}')
    return userStorage as Storage
  }, [])

  const get = useCallback(() => {
    const storage = getStorage()
    return storage?.[scope]?.[key] as T
  }, [key, scope, getStorage])

  const set = useCallback(
    (value: T) => {
      const updatedUserStorage = getStorage()
      if (!(scope in updatedUserStorage)) {
        updatedUserStorage[scope] = {}
      }
      updatedUserStorage[scope][key] = value as T
      setUserStorage(currentUser, updatedUserStorage)
    },
    [key, scope, getStorage],
  )

  const reset = useCallback(() => {
    const storage = getStorage()
    if (scope in storage && key in storage[scope]) {
      const currentUserStorage = {...storage}
      const currentScopeStorage = currentUserStorage[scope]
      delete currentScopeStorage[key]
      setUserStorage(currentUser, currentUserStorage)
    }
  }, [key, scope, getStorage])

  return [get, set, reset]
}
