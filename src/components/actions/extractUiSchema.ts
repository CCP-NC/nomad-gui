import {RJSFSchema, UiSchema} from '@rjsf/utils'

/**
 * Checks if a value is a valid schema object (not null, undefined, or boolean)
 */
function isSchemaObject(value: unknown): value is RJSFSchema {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * Extracts uiSchema from a JSON Schema by looking for `uiSchema` keys
 * at each level. This allows embedding ui schema hints directly in the
 * JSON Schema (e.g., from Pydantic's json_schema_extra) and extracting
 * them for use with RJSF's uiSchema prop.
 *
 * @param schema - The JSON Schema to extract uiSchema from
 * @param rootSchema - The root schema for resolving $ref references (defaults to schema)
 * @returns A uiSchema object for use with RJSF
 */
export function extractUiSchema(
  schema: RJSFSchema,
  rootSchema?: RJSFSchema
): UiSchema {
  // Handle non-object schemas (null, boolean, undefined)
  if (!isSchemaObject(schema)) {
    return {}
  }

  const root = rootSchema ?? schema
  const uiSchema: UiSchema = {}

  // Extract uiSchema object from current level
  const schemaUi = schema['uiSchema'] as UiSchema | undefined
  if (schemaUi && isSchemaObject(schemaUi)) {
    Object.assign(uiSchema, schemaUi)
  }

  // Also support "hidden": true in schema
  if (schema['hidden'] === true) {
    uiSchema['ui:widget'] = 'hidden'
  }

  // Handle $ref - resolve and extract from referenced definition
  if (schema.$ref && typeof schema.$ref === 'string') {
    const refPath = schema.$ref
      .replace('#/$defs/', '')
      .replace('#/definitions/', '')  // Support both $defs and definitions
    const defs = (root.$defs ?? root.definitions) as
      | Record<string, RJSFSchema>
      | undefined
    if (defs && defs[refPath]) {
      const refUi = extractUiSchema(defs[refPath], root)
      // Merge ref ui schema with any ui schema at this level
      return {...uiSchema, ...refUi}
    }
  }

  // Extract from properties
  if (schema.properties) {
    for (const [propName, propSchema] of Object.entries(schema.properties)) {
      if (!isSchemaObject(propSchema)) continue
      const propUi = extractUiSchema(propSchema, root)
      if (Object.keys(propUi).length > 0) {
        uiSchema[propName] = propUi
      }
    }
  }

  // Handle items for arrays (single schema, not tuple)
  if (schema.items && isSchemaObject(schema.items)) {
    const itemsUi = extractUiSchema(schema.items, root)
    if (Object.keys(itemsUi).length > 0) {
      uiSchema['items'] = itemsUi
    }
  }

  return uiSchema
}
