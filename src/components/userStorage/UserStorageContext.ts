import {createContext} from 'react'

export type UserStorageContextValue = {
  /**
   * Whether storage is enabled. Storage is only enabled when a user is
   * signed in; when disabled, `get` returns `undefined` and `set`/`unset`
   * are no-ops.
   */
  enabled: boolean
  /** Read a single preference value by dot-path (e.g. `"appearance.theme.name"`). */
  get: <T>(path: string) => T | undefined
  /** Write a single preference value by dot-path. */
  set: <T>(path: string, value: T) => void
  /** Delete a single preference by dot-path. */
  unset: (path: string) => void
}

export const UserStorageContext = createContext<
  UserStorageContextValue | undefined
>(undefined)
