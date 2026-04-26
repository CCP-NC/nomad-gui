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
 * Returns whether user storage is currently available. Storage is only
 * available while a user is signed in; UI controls that depend on storage
 * (e.g. pin buttons, theme toggle) should disable themselves when this
 * returns `false`.
 */
export function useUserStorageEnabled(): boolean {
  return useUserStorageContext().enabled
}

/**
 * Read and write a single preference by dot-path.
 *
 * Returns a `[value, set, reset, enabled]` tuple. When the user is not
 * signed in, `value` is `undefined` and `set`/`reset` are no-ops; the
 * `enabled` flag reflects this so callers can disable UI accordingly.
 *
 * @example
 * ```ts
 * const [theme, setTheme, resetTheme, enabled] = useUserStorage<string>('appearance.theme.name')
 * ```
 */
export function useUserStorage<T>(
  path: string,
): [
  value: T | undefined,
  set: (value: T | ((prev: T | undefined) => T)) => void,
  reset: () => void,
  enabled: boolean,
] {
  'use no memo'

  const {enabled, get, set, unset} = useUserStorageContext()

  const value = enabled ? get<T>(path) : undefined

  const setter = useCallback(
    (valueOrUpdater: T | ((prev: T | undefined) => T)) => {
      if (!enabled) return
      if (typeof valueOrUpdater === 'function') {
        const current = get<T>(path)
        const newValue = (valueOrUpdater as (prev: T | undefined) => T)(current)
        set(path, newValue)
      } else {
        set(path, valueOrUpdater)
      }
    },
    [enabled, get, set, path],
  )

  const reset = useCallback(() => {
    if (!enabled) return
    unset(path)
  }, [enabled, unset, path])

  return [value, setter, reset, enabled]
}
