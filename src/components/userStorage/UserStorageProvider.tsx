import {ReactNode, useCallback, useMemo, useReducer} from 'react'

import {LocalStorageBackend, PreferencesStorage} from './StorageBackend'
import {UserStorageContext, UserStorageContextValue} from './UserStorageContext'

export type PreferencesProviderProps = {
  children: ReactNode
  /** Inject a custom storage backend. Defaults to `LocalStorageBackend`. */
  storage?: PreferencesStorage
}

export function UserStorageProvider({
  children,
  storage: storageProp,
}: PreferencesProviderProps) {
  const storage = useMemo(() => {
    const s = storageProp ?? new LocalStorageBackend()
    s.load()
    return s
  }, [storageProp])

  // Incrementing version triggers re-renders when data changes.
  const [version, bump] = useReducer((v: number) => v + 1, 0)

  const get = useCallback(
    <T,>(path: string): T | undefined => {
      return storage.get<T>(path)
    },
    [storage],
  )

  const set = useCallback(
    <T,>(path: string, value: T) => {
      storage.set(path, value)
      storage.save()
      bump()
    },
    [storage],
  )

  const unset = useCallback(
    (path: string) => {
      storage.unset(path)
      storage.save()
      bump()
    },
    [storage],
  )

  const value: UserStorageContextValue = useMemo(
    () => ({get, set, unset}),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [get, set, unset, version],
  )

  return (
    <UserStorageContext.Provider value={value}>
      {children}
    </UserStorageContext.Provider>
  )
}
