/**
 * User preferences schema.
 *
 * Preferences are stored as a single nested JSON document. Values are
 * accessed via dot-separated key paths, e.g.:
 *
 *   - `"appearance.theme.name"`
 *   - `"projects.<id>.units"`
 *   - `"pinned-apps"`
 *
 * Type safety is enforced at the call-site via the generic parameter on
 * `usePreference<T>`.
 */

/** The preferences document – an arbitrarily nested JSON-serialisable object. */
export type Preferences = Record<string, unknown>
export const defaultPreferences: Preferences = {}

/**
 * Validates and normalises a raw value into a well-formed `Preferences`
 * object. Non-object inputs are replaced with `{}`.
 */
export function validatePreferences(raw: unknown): Preferences {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    return {...defaultPreferences}
  }
  return {...(raw as Preferences)}
}
