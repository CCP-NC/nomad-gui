import {RJSFSchema} from '@rjsf/utils'

import {isActionAssetRef} from '../../hooks/useActions'
import {
  getActionAssetWidgetOptions,
  isActionAssetSchema,
  resolveSchema,
} from './actionAssetSchema'
import {toFieldPathKey} from './fieldPathKey'

type UploadedAssetRefs = Record<string, unknown>

function findNestedActionAssetRef(value: unknown): unknown {
  if (!value || typeof value !== 'object') {
    return undefined
  }

  for (const candidate of Object.values(value as Record<string, unknown>)) {
    if (isActionAssetRef(candidate)) {
      return candidate
    }
    const nested = findNestedActionAssetRef(candidate)
    if (nested) {
      return nested
    }
  }

  return undefined
}

function getUploadedAssetRef(
  uploadedAssetRefs: UploadedAssetRefs,
  path: ReadonlyArray<string>,
): unknown {
  const byPath = uploadedAssetRefs[toFieldPathKey(path)]
  if (isActionAssetRef(byPath)) {
    return byPath
  }

  return undefined
}

function normalizeNode(
  schema: RJSFSchema,
  value: unknown,
  rootSchema: RJSFSchema,
  uploadedAssetRefs: UploadedAssetRefs,
  path: ReadonlyArray<string>,
): unknown {
  const resolvedSchema = resolveSchema(schema, rootSchema)
  const widgetOptions = getActionAssetWidgetOptions(schema, rootSchema)

  if (widgetOptions) {
    if (isActionAssetRef(value)) {
      return value
    }

    if (value && typeof value === 'object') {
      const record = value as Record<string, unknown>
      const leafKey = path[path.length - 1]
      if (leafKey && isActionAssetRef(record[leafKey])) {
        return record[leafKey]
      }

      const nested = findNestedActionAssetRef(record)
      if (nested) {
        return nested
      }
    }

    const fromUpload = getUploadedAssetRef(uploadedAssetRefs, path)
    return fromUpload ?? value
  }

  if (resolvedSchema.type === 'object' && resolvedSchema.properties) {
    const input =
      value && typeof value === 'object'
        ? (value as Record<string, unknown>)
        : {}
    const output: Record<string, unknown> = {}

    for (const [key, childSchema] of Object.entries(
      resolvedSchema.properties,
    )) {
      const childPath = [...path, key]
      let childValue = input[key]

      if (
        childValue === undefined &&
        isActionAssetSchema(childSchema, rootSchema)
      ) {
        if (isActionAssetRef(input)) {
          childValue = input
        } else {
          childValue =
            findNestedActionAssetRef(input) ??
            getUploadedAssetRef(uploadedAssetRefs, childPath)
        }
      }

      output[key] = normalizeNode(
        childSchema,
        childValue,
        rootSchema,
        uploadedAssetRefs,
        childPath,
      )
    }

    return output
  }

  if (
    resolvedSchema.type === 'array' &&
    resolvedSchema.items &&
    Array.isArray(value)
  ) {
    return value.map((item, index) =>
      normalizeNode(
        resolvedSchema.items as RJSFSchema,
        item,
        rootSchema,
        uploadedAssetRefs,
        [...path, index.toString()],
      ),
    )
  }

  return value
}

export function normalizeActionAssetPayload(
  schema: RJSFSchema,
  formData: unknown,
  uploadedAssetRefs: UploadedAssetRefs = {},
): unknown {
  return normalizeNode(schema, formData, schema, uploadedAssetRefs, [])
}
