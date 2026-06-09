import {RJSFSchema, RegistryFieldsType, UiSchema} from '@rjsf/utils'

import {getActionAssetWidgetOptions, resolveSchema} from './actionAssetSchema'
import ActionAssetUploadWidget from './widgets/ActionAssetUploadWidget'

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function buildSchemaWidgetUi(
  schema: RJSFSchema,
  rootSchema: RJSFSchema,
): UiSchema {
  const widgetOptions = getActionAssetWidgetOptions(schema, rootSchema)
  if (widgetOptions) {
    return {
      'ui:field': 'ActionAssetUploadWidget',
      'ui:fieldReplacesAnyOrOneOf': true,
      'ui:options': widgetOptions,
    }
  }

  const resolvedSchema = resolveSchema(schema, rootSchema)
  if (resolvedSchema.type === 'object' && resolvedSchema.properties) {
    const objectUi: UiSchema = {}
    for (const [key, child] of Object.entries(resolvedSchema.properties)) {
      objectUi[key] = buildSchemaWidgetUi(child, rootSchema)
    }
    return objectUi
  }

  if (resolvedSchema.type === 'array' && resolvedSchema.items) {
    return {
      items: buildSchemaWidgetUi(resolvedSchema.items, rootSchema),
    }
  }

  return {}
}

export function getActionFields(): RegistryFieldsType {
  return {
    ActionAssetUploadWidget,
  }
}

export function buildActionWidgetsUiSchema(schema: RJSFSchema): UiSchema {
  return buildSchemaWidgetUi(schema, schema)
}

export function mergeUiSchemas(base: UiSchema, override?: UiSchema): UiSchema {
  if (!override) return base
  const merged: UiSchema = {...base}

  for (const [key, overrideValue] of Object.entries(override)) {
    const baseValue = merged[key]
    if (isRecord(baseValue) && isRecord(overrideValue)) {
      merged[key] = mergeUiSchemas(
        baseValue as UiSchema,
        overrideValue as UiSchema,
      )
    } else {
      merged[key] = overrideValue as UiSchema[string]
    }
  }

  return merged
}
