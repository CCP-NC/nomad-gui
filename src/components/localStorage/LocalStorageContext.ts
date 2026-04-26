import {createContext} from 'react'

export type LocalStorageContextValue = {
  /** Read a single preference value by dot-path. */
  get: <T>(path: string) => T | undefined
  /** Write a single preference value by dot-path. */
  set: <T>(path: string, value: T) => void
  /** Delete a single preference by dot-path. */
  unset: (path: string) => void
}

export const LocalStorageContext = createContext<
  LocalStorageContextValue | undefined
>(undefined)
