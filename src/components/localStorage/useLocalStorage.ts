import {useCallback, useContext} from 'react'

import {
  LocalStorageContext,
  LocalStorageContextValue,
} from './LocalStorageContext'

export function useLocalStorageContext(): LocalStorageContextValue {
  const ctx = useContext(LocalStorageContext)
  if (!ctx)
    throw new Error(
      'useLocalStorage must be used within a LocalStorageProvider',
    )
  return ctx
}

/**
 * Read and write a single preference by dot-path against browser-wide
 * (non-user-scoped) storage. Always available regardless of auth state.
 *
 * Returns a `[value, set, reset]` tuple.
 */
export function useLocalStorage<T>(
  path: string,
): [
  value: T | undefined,
  set: (value: T | ((prev: T | undefined) => T)) => void,
  reset: () => void,
] {
  'use no memo'
  const {get, set, unset} = useLocalStorageContext()

  const value = get<T>(path)

  const setter = useCallback(
    (valueOrUpdater: T | ((prev: T | undefined) => T)) => {
      if (typeof valueOrUpdater === 'function') {
        const current = get<T>(path)
        const newValue = (valueOrUpdater as (prev: T | undefined) => T)(current)
        set(path, newValue)
      } else {
        set(path, valueOrUpdater)
      }
    },
    [get, set, path],
  )

  const reset = useCallback(() => {
    unset(path)
  }, [unset, path])

  return [value, setter, reset]
}
