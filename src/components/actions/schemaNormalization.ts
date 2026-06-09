import {RJSFSchema} from '@rjsf/utils'

import {isActionAssetSchema} from './actionAssetSchema'

// Narrow unknown values into plain object records for safe schema traversal.
function isObjectRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

// Detect JSON Schema variants that represent the `null` branch of a union.
function isNullSchema(value: unknown): boolean {
  if (!isObjectRecord(value)) return false
  if (value.type === 'null') return true
  if (Array.isArray(value.type)) {
    return value.type.length === 1 && value.type[0] === 'null'
  }
  return false
}

// Recursively collapse `anyOf: [X, null]` into `X` so RJSF renders a direct input.
function normalizeNode(node: unknown, rootSchema: RJSFSchema): unknown {
  if (Array.isArray(node)) {
    return node.map((item) => normalizeNode(item, rootSchema))
  }

  if (!isObjectRecord(node)) {
    return node
  }

  const normalizedNode: Record<string, unknown> = Object.fromEntries(
    Object.entries(node).map(([key, value]) => [
      key,
      normalizeNode(value, rootSchema),
    ]),
  )

  const anyOf = normalizedNode.anyOf
  if (Array.isArray(anyOf)) {
    const nonNullOptions = anyOf.filter((option) => !isNullSchema(option))
    const hasNullOption = nonNullOptions.length !== anyOf.length
    if (
      hasNullOption &&
      nonNullOptions.length === 1 &&
      isObjectRecord(nonNullOptions[0]) &&
      !isActionAssetSchema(node as RJSFSchema, rootSchema)
    ) {
      const mergedNode: Record<string, unknown> = {
        ...normalizedNode,
        ...nonNullOptions[0],
      }
      delete mergedNode.anyOf
      if (mergedNode.default === null) {
        delete mergedNode.default
      }
      return mergedNode
    }
  }

  return normalizedNode
}

// Normalize nullable unions in an RJSF schema while preserving optionality.
export function normalizeNullableAnyOfSchema(schema: RJSFSchema): RJSFSchema {
  return normalizeNode(schema, schema) as RJSFSchema
}
