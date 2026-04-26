import {ReactNode, useCallback, useMemo, useState} from 'react'

import {
  LOCAL_STORAGE_KEY,
  LocalStorageBackend,
  PreferencesStorage,
} from '../userStorage/StorageBackend'
import {
  LocalStorageContext,
  LocalStorageContextValue,
} from './LocalStorageContext'

export type LocalStorageProviderProps = {
  children: ReactNode
  /**
   * Inject a custom storage backend. Intended for tests/storybook; defaults
   * to a `LocalStorageBackend` writing to a browser-wide key.
   */
  storage?: PreferencesStorage
}

/**
 * Provides browser-wide preferences storage that is NOT scoped to a user.
 * Use for settings that should persist for anonymous visitors as well —
 * e.g. color mode, dismissed cookie banners.
 */
export function LocalStorageProvider({
  children,
  storage: storageProp,
}: LocalStorageProviderProps) {
  'use no memo'
  const storage = useMemo(() => {
    const s = storageProp ?? new LocalStorageBackend(LOCAL_STORAGE_KEY)
    s.load()
    return s
  }, [storageProp])

  const [version, setVersion] = useState(0)
  const bump = useCallback(() => setVersion((v) => v + 1), [])

  const get = useCallback(
    <T,>(path: string): T | undefined => storage.get<T>(path),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [storage, version],
  )

  const set = useCallback(
    <T,>(path: string, v: T) => {
      storage.set(path, v)
      storage.save()
      bump()
    },
    [storage, bump],
  )

  const unset = useCallback(
    (path: string) => {
      storage.unset(path)
      storage.save()
      bump()
    },
    [storage, bump],
  )

  const value: LocalStorageContextValue = useMemo(
    () => ({get, set, unset}),
    [get, set, unset],
  )

  return (
    <LocalStorageContext.Provider value={value}>
      {children}
    </LocalStorageContext.Provider>
  )
}
