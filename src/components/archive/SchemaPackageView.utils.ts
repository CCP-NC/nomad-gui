import {JSONObject} from '../../utils/types'

export function isSchemaPackageValue(value: unknown): value is JSONObject {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return false
  }
  const sectionDefinitions = (value as JSONObject).section_definitions
  return Boolean(
    Array.isArray(sectionDefinitions) ||
      (sectionDefinitions &&
        typeof sectionDefinitions === 'object' &&
        !Array.isArray(sectionDefinitions)),
  )
}
