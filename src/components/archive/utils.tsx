import {isArray, isEmpty, isNil, isPlainObject} from 'lodash-es'

import {ArchiveEditParams} from '../../api/mutations'
import {MSectionResponse} from '../../models/graphResponseModels'
import {getSchemaNameAndVersion} from '../editor/utils'
import {ArchiveChangeWithOldValue} from './useArchive'

/**
 * Determines whether an archive property should be displayed.
 *
 * This function evaluates the provided parameters to decide if an archive property
 * should be shown in the UI. Specifically, if the property is not editable (editable is false or undefined)
 * and the disableUnavailable flag is true, the function checks whether the provided value is empty.
 * A value is considered empty if it is null or undefined, or if it is an array or plain object with no elements.
 *
 * @param editable - A boolean flag indicating whether the property is editable. If undefined, the property is considered non-editable.
 * @param disableUnavailable - A boolean flag that, when true, disables the property if the value is empty.
 * @param value - The value associated with the property. This could be any type, and it is checked for emptiness if necessary.
 * @returns A boolean indicating whether the archive property should be displayed. It returns false if the property is non-editable,
 *          disableUnavailable is true, and the value is empty; otherwise, it returns true.
 */
export function showArchiveProperty(
  editable: boolean | undefined,
  disableUnavailable: boolean | undefined,
  value: unknown,
) {
  return (
    editable ||
    !disableUnavailable ||
    !(
      isNil(value) ||
      ((isArray(value) || isPlainObject(value)) && isEmpty(value))
    )
  )
}

/**
 * Parses a section path string into an array of section objects with metadata.
 *
 * This function takes a path string (e.g., "section/subsection/0/item/1") and converts it
 * into an array of section objects. Each section object contains the section name,
 * the cumulative path up to that section, and an optional index if the section represents
 * an array element. Array indices in the path are detected when a numeric segment follows
 * a non-numeric segment, and they are formatted as bracket notation (e.g., "item[1]").
 *
 * @param path - A string representing the hierarchical path, with segments separated by forward slashes.
 *               Array indices should be represented as separate numeric segments following the array name.
 *               The legacy `section:0` notation is also accepted and normalized.
 * @returns An array of section objects, where each object contains:
 *          - `name`: The section name, with array notation if applicable (e.g., "item[1]")
 *          - `path`: The cumulative path from the root to this section
 *          - `index`: The array index as a string if this section represents an array element, undefined otherwise
 *
 * @example
 * ```typescript
 * parseSectionPath("archive/run/0/calculation")
 * // Returns:
 * // [
 * //   { name: "archive", path: "archive", index: undefined },
 * //   { name: "run[0]", path: "archive/run/0", index: 0 },
 * //   { name: "calculation", path: "archive/run/0/calcuation", index: undefined },
 * // ]
 * ```
 */
export function parseSectionPath(path: string) {
  const normalizedPath = path.replace(
    /(^|\/)([^/]+):(-?\d+)(?=\/|$)/g,
    '$1$2/$3',
  )
  const segments = normalizedPath.split('/')
  const sections = []
  for (let i = 0; i < segments.length; i++) {
    let segment = segments[i]
    const nextSegment = segments[i + 1]
    const isIndexed = !isNaN(Number(nextSegment))
    if (isIndexed) {
      segment = `${segment}[${nextSegment}]`
      i += 1
    }
    sections.push({
      name: segment,
      path: segments.slice(0, i + 1).join('/'),
      index: isIndexed ? nextSegment : undefined,
    })
  }
  return sections
}

function getMDefIdentifier(
  mDef: MSectionResponse['m_def'],
): string | undefined {
  if (typeof mDef === 'string') {
    return mDef
  }
  return mDef?.m_def_id || mDef?.m_def
}

/**
 * Cleans up problematic values from the archive changes to avoid processing issues
 */
export function cleanUpArchiveChanges(
  changes: ArchiveChangeWithOldValue[],
): ArchiveChangeWithOldValue[] {
  const cleanedChanges = changes.map((change) => {
    const {new_value, ...rest} = change
    let cleanedNewValue = new_value
    if (Array.isArray(new_value)) {
      // Undefined values in arrays translate to python None values and cause processing errors in the backend
      cleanedNewValue = new_value.filter((item) => item !== undefined)
    }

    return {
      ...rest,
      new_value: cleanedNewValue,
    }
  })
  return cleanedChanges
}
/**
 * Converts local archive changes into the backend edit format, while normalizing
 * subsection type information (`m_def`/`m_def_id`) for polymorphic sections.
 */
export function serializeArchiveChanges(
  changes: ArchiveChangeWithOldValue[],
): ArchiveEditParams[] {
  return changes.map((change) => {
    const apiChange = {
      ...change,
    }
    const newValue = change.new_value as MSectionResponse

    // If the changes contains a new value with m_def, we need to convert it to the
    // backend format. TODO: The backend currently only supports the name of the m_def:
    // the version is here dropped.
    if (newValue?.m_def) {
      const identifier = getMDefIdentifier(newValue.m_def)

      if (identifier) {
        apiChange.new_value = {
          ...newValue,
          m_def: getSchemaNameAndVersion(identifier).name,
        }
        // If the identifier was already an ID, preserve it in m_def_id
        if (identifier !== (newValue.m_def as {m_def?: string})?.m_def) {
          ;(apiChange.new_value as MSectionResponse).m_def_id = identifier
        }
      }
    }

    if ('oldValue' in apiChange) {
      delete apiChange.oldValue
    }

    return apiChange
  })
}

/**
 * Serializes a full archive object into a backend-compatible payload by
 * normalizing runtime metainfo fields.
 */
export function serializeArchiveForBackend(
  value: unknown,
  seen: WeakSet<object> = new WeakSet(),
): unknown {
  if (value === null || value === undefined) {
    return value
  }
  if (Array.isArray(value)) {
    return value.map((item) => serializeArchiveForBackend(item, seen))
  }
  if (typeof value !== 'object') {
    return value
  }
  if (seen.has(value)) {
    return undefined
  }
  seen.add(value)

  const input = value as Record<string, unknown>
  const output: Record<string, unknown> = {}

  const sectionValue = value as MSectionResponse
  const identifier = getMDefIdentifier(sectionValue.m_def)

  if (identifier) {
    output.m_def = getSchemaNameAndVersion(identifier).name
    if (identifier !== (sectionValue.m_def as {m_def?: string})?.m_def) {
      output.m_def_id = identifier
    }
  }

  for (const [key, child] of Object.entries(input)) {
    if (key === 'm_def' || key === 'm_def_id' || key.startsWith('_')) {
      continue
    }
    output[key] = serializeArchiveForBackend(child, seen)
  }

  return output
}
