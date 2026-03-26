import {createContext} from 'react'

export type UserStorageContextValue = {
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
