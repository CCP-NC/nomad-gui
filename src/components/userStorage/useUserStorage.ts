import {useCallback, useContext} from 'react'

import {UserStorageContext, UserStorageContextValue} from './UserStorageContext'

/**
 * Access the full preferences context.
 * Throws if used outside of `PreferencesProvider`.
 */
export function useUserStorageContext(): UserStorageContextValue {
  const ctx = useContext(UserStorageContext)
  if (!ctx)
    throw new Error('usePreferences must be used within a PreferencesProvider')
  return ctx
}

/**
 * Read and write a single preference by dot-path.
 *
 * Returns a `[value, set, reset]` tuple.
 *
 * @example
 * ```ts
 * const [theme, setTheme, resetTheme] = usePreference<string>('appearance.theme.name')
 * const [units, setUnits] = usePreference<string>('projects.abc123.units')
 * ```
 */
export function useUserStorage<T>(
  path: string,
): [value: T, set: (value: T | ((prev: T) => T)) => void, reset: () => void] {
  'use no memo'

  const {get, set, unset} = useUserStorageContext()

  const value = get<T>(path)

  const setter = useCallback(
    (valueOrUpdater: T | ((prev: T) => T)) => {
      if (typeof valueOrUpdater === 'function') {
        const current = get<T>(path) as T
        const newValue = (valueOrUpdater as (prev: T) => T)(current)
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

  return [value as T, setter, reset]
}
