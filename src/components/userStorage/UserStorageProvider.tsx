import {ReactNode, useCallback, useMemo, useReducer} from 'react'

import useAuth from '../../hooks/useAuth'
import {
  LocalStorageBackend,
  PreferencesStorage,
  getUserStorageKey,
} from './StorageBackend'
import {UserStorageContext, UserStorageContextValue} from './UserStorageContext'

export type PreferencesProviderProps = {
  children: ReactNode
  /**
   * Inject a custom storage backend. When provided, the backend is used
   * regardless of authentication state (intended for tests/storybook).
   * Otherwise, storage is only available while a user is signed in and
   * is scoped per-user.
   */
  storage?: PreferencesStorage
}

export function UserStorageProvider({
  children,
  storage: storageProp,
}: PreferencesProviderProps) {
  const {user} = useAuth()
  const userId = user?.profile?.sub

  const storage = useMemo(() => {
    if (storageProp) {
      storageProp.load()
      return storageProp
    }
    if (!userId) return null
    const s = new LocalStorageBackend(getUserStorageKey(userId))
    s.load()
    return s
  }, [storageProp, userId])

  const enabled = storage !== null

  // Incrementing version triggers re-renders when data changes.
  const [version, bump] = useReducer((v: number) => v + 1, 0)

  const get = useCallback(
    <T,>(path: string): T | undefined => {
      if (!storage) return undefined
      return storage.get<T>(path)
    },
    [storage],
  )

  const set = useCallback(
    <T,>(path: string, value: T) => {
      if (!storage) return
      storage.set(path, value)
      storage.save()
      bump()
    },
    [storage],
  )

  const unset = useCallback(
    (path: string) => {
      if (!storage) return
      storage.unset(path)
      storage.save()
      bump()
    },
    [storage],
  )

  const value: UserStorageContextValue = useMemo(
    () => ({enabled, get, set, unset}),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [enabled, get, set, unset, version],
  )

  return (
    <UserStorageContext.Provider value={value}>
      {children}
    </UserStorageContext.Provider>
  )
}
