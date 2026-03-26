import type {Preferences} from './schema'

/** Split a dot-path string into segments. */
export function splitPath(path: string): string[] {
  return path.split('.')
}

/** Read a nested value from `obj` using a dot-path. */
export function getByPath<T = unknown>(
  obj: Preferences,
  path: string,
): T | undefined {
  const keys = splitPath(path)
  let current: unknown = obj
  for (const key of keys) {
    if (typeof current !== 'object' || current === null) return undefined
    current = (current as Record<string, unknown>)[key]
  }
  return current as T | undefined
}

/** Return a shallow-immutable copy of `obj` with `value` set at `path`. */
export function setByPath(
  obj: Preferences,
  path: string,
  value: unknown,
): Preferences {
  const keys = splitPath(path)
  if (keys.length === 0) return obj

  const root = {...obj}
  let current: Record<string, unknown> = root

  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i]
    const next = current[key]
    const copy =
      typeof next === 'object' && next !== null && !Array.isArray(next)
        ? {...(next as Record<string, unknown>)}
        : {}
    current[key] = copy
    current = copy
  }

  current[keys[keys.length - 1]] = value
  return root
}

/** Return a shallow-immutable copy of `obj` with the value at `path` removed. */
export function unsetByPath(obj: Preferences, path: string): Preferences {
  const keys = splitPath(path)
  if (keys.length === 0) return obj

  const root = {...obj}
  let current: Record<string, unknown> = root

  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i]
    const next = current[key]
    if (typeof next !== 'object' || next === null) return root
    const copy = {...(next as Record<string, unknown>)}
    current[key] = copy
    current = copy
  }

  delete current[keys[keys.length - 1]]
  return root
}
