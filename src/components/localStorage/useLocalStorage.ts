import {useCallback, useContext, useEffect, useRef} from 'react'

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

  // Read `get` through a ref so the setter's identity stays stable across
  // version bumps. `get` changes on every write (it depends on `version`),
  // and consumers that list this setter in effect deps would otherwise
  // re-fire on every write — easy to turn into an infinite loop when a
  // mount effect calls the setter.
  const getRef = useRef(get)
  useEffect(() => {
    getRef.current = get
  }, [get])

  const setter = useCallback(
    (valueOrUpdater: T | ((prev: T | undefined) => T)) => {
      if (typeof valueOrUpdater === 'function') {
        const current = getRef.current<T>(path)
        const newValue = (valueOrUpdater as (prev: T | undefined) => T)(current)
        set(path, newValue)
      } else {
        set(path, valueOrUpdater)
      }
    },
    [set, path],
  )

  const reset = useCallback(() => {
    unset(path)
  }, [unset, path])

  return [value, setter, reset]
}
