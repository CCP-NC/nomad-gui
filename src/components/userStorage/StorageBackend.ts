import {Preferences, validatePreferences} from './schema'
import {getByPath, setByPath, unsetByPath} from './utils'

/**
 * Abstraction for preferences persistence.
 *
 * The default implementation writes to `localStorage`. Alternative backends
 * (e.g. HTTP API, IndexedDB) can be injected via `PreferencesProvider`.
 */
export interface PreferencesStorage {
  /** Load the full preferences document from persistent storage into memory. */
  load(): Preferences
  /** Read a single value by dot-path from the in-memory document. */
  get<T = unknown>(path: string): T | undefined
  /** Update a single value in-memory by dot-path. Does NOT persist yet. */
  set(path: string, value: unknown): void
  /** Remove a single value in-memory by dot-path. Does NOT persist yet. */
  unset(path: string): void
  /** Persist the current in-memory document to storage. */
  save(): void
}

const DEFAULT_STORAGE_KEY = 'nomad-user-storage'

export class LocalStorageBackend implements PreferencesStorage {
  private key: string
  private data: Preferences

  constructor(key = DEFAULT_STORAGE_KEY) {
    this.key = key
    this.data = {}
  }

  load(): Preferences {
    try {
      const raw = localStorage.getItem(this.key)
      this.data = raw ? validatePreferences(JSON.parse(raw)) : {}
    } catch {
      this.data = {}
    }
    return {...this.data}
  }

  get<T = unknown>(path: string): T | undefined {
    return getByPath<T>(this.data, path)
  }

  set(path: string, value: unknown): void {
    this.data = setByPath(this.data, path, value)
  }

  unset(path: string): void {
    this.data = unsetByPath(this.data, path)
  }

  save(): void {
    localStorage.setItem(this.key, JSON.stringify(this.data))
  }
}
