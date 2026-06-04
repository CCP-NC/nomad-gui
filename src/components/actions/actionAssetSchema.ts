import {RJSFSchema} from '@rjsf/utils'

import {
  ACTION_ASSET_REF_FIELD,
  ACTION_ASSET_REF_TYPE,
} from '../../hooks/useActions'

type SchemaObject = RJSFSchema & {
  $ref?: string
  ['x-nomad-widget']?: string
  accept?: string[] | string
  properties?: Record<string, RJSFSchema>
  items?: RJSFSchema
  required?: string[]
  oneOf?: Array<RJSFSchema | boolean>
  anyOf?: Array<RJSFSchema | boolean>
  type?: string
}

const ASSET_WIDGET_MARKERS = [
  'audio-upload',
  'image-upload',
  'file-upload',
] as const
export type ActionAssetWidgetMarker = (typeof ASSET_WIDGET_MARKERS)[number]

const ASSET_WIDGETS = new Set<ActionAssetWidgetMarker>(ASSET_WIDGET_MARKERS)
const MAX_SCHEMA_RESOLUTION_DEPTH = 12

function isActionAssetWidgetMarker(
  value: string,
): value is ActionAssetWidgetMarker {
  return ASSET_WIDGETS.has(value as ActionAssetWidgetMarker)
}

function decodePointerToken(token: string): string {
  return token.replace(/~1/g, '/').replace(/~0/g, '~')
}

function resolveLocalSchemaRef(
  rootSchema: RJSFSchema,
  ref: string,
): SchemaObject | undefined {
  if (!ref.startsWith('#/')) return undefined

  const segments = ref
    .slice(2)
    .split('/')
    .filter(Boolean)
    .map(decodePointerToken)

  let current: unknown = rootSchema
  for (const segment of segments) {
    if (!current || typeof current !== 'object') {
      return undefined
    }
    const record = current as Record<string, unknown>
    if (!(segment in record)) {
      return undefined
    }
    current = record[segment]
  }

  return current && typeof current === 'object'
    ? (current as SchemaObject)
    : undefined
}

function mergeSchemaHints(
  source: SchemaObject,
  resolved: SchemaObject,
): SchemaObject {
  return {
    ...resolved,
    ...(source['x-nomad-widget']
      ? {'x-nomad-widget': source['x-nomad-widget']}
      : {}),
    ...(source.accept !== undefined ? {accept: source.accept} : {}),
  }
}

export function resolveSchema(
  schema: RJSFSchema,
  rootSchema: RJSFSchema,
  depth = 0,
): SchemaObject {
  const schemaObj = schema as SchemaObject
  if (depth >= MAX_SCHEMA_RESOLUTION_DEPTH) {
    return schemaObj
  }

  const variants = schemaObj.anyOf || schemaObj.oneOf
  if (Array.isArray(variants) && variants.length > 0) {
    const candidateSchemas = variants.filter(
      (candidate): candidate is RJSFSchema =>
        Boolean(candidate) && typeof candidate === 'object',
    )
    if (candidateSchemas.length === 0) {
      return schemaObj
    }

    const nonNullVariant =
      candidateSchemas.find((candidate) => {
        const resolved = resolveSchema(candidate, rootSchema, depth + 1)
        return resolved.type !== 'null'
      }) || candidateSchemas[0]

    const resolvedVariant = resolveSchema(nonNullVariant, rootSchema, depth + 1)
    return mergeSchemaHints(schemaObj, resolvedVariant)
  }

  if (typeof schemaObj.$ref === 'string') {
    const resolvedRef = resolveLocalSchemaRef(rootSchema, schemaObj.$ref)
    if (resolvedRef) {
      const resolvedSchema = resolveSchema(resolvedRef, rootSchema, depth + 1)
      return mergeSchemaHints(schemaObj, resolvedSchema)
    }
  }

  return schemaObj
}

function hasExplicitActionAssetContract(schema: SchemaObject): boolean {
  const required = new Set(schema.required || [])
  const properties = schema.properties || {}
  const markerSchema = properties[ACTION_ASSET_REF_FIELD] as
    | (RJSFSchema & {const?: unknown})
    | undefined
  return (
    schema.type === 'object' &&
    markerSchema?.const === ACTION_ASSET_REF_TYPE &&
    'filename' in properties &&
    'media_type' in properties &&
    'size' in properties &&
    required.has(ACTION_ASSET_REF_FIELD) &&
    required.has('filename')
  )
}

export function isActionAssetSchema(
  schema: RJSFSchema,
  rootSchema: RJSFSchema,
): boolean {
  const resolved = resolveSchema(schema, rootSchema)
  const marker = resolved['x-nomad-widget']
  if (typeof marker === 'string' && isActionAssetWidgetMarker(marker)) {
    return true
  }
  return hasExplicitActionAssetContract(resolved)
}

export function getActionAssetWidgetOptions(
  schema: RJSFSchema,
  rootSchema: RJSFSchema,
): {marker: ActionAssetWidgetMarker; accept?: string[] | string} | null {
  const resolved = resolveSchema(schema, rootSchema)
  const marker = resolved['x-nomad-widget']
  const widgetMarker: ActionAssetWidgetMarker | null =
    typeof marker === 'string' && isActionAssetWidgetMarker(marker)
      ? marker
      : hasExplicitActionAssetContract(resolved)
        ? 'file-upload'
        : null

  if (!widgetMarker) {
    return null
  }

  return {
    marker: widgetMarker,
    ...(resolved.accept !== undefined ? {accept: resolved.accept} : {}),
  }
}

export function withActionAssetWidget(
  schema: RJSFSchema,
  marker: ActionAssetWidgetMarker,
  accept?: string[] | string,
): RJSFSchema {
  const schemaObj = schema as SchemaObject
  const markerProperty: RJSFSchema = {
    type: 'string',
    const: ACTION_ASSET_REF_TYPE,
  }
  const schemaWithContract =
    schemaObj.type === 'object'
      ? {
          ...schemaObj,
          required: Array.from(
            new Set([
              ...(schemaObj.required || []),
              ACTION_ASSET_REF_FIELD,
              'filename',
              'media_type',
              'size',
            ]),
          ),
          properties: {
            ...(schemaObj.properties || {}),
            [ACTION_ASSET_REF_FIELD]: markerProperty,
          },
        }
      : schemaObj

  return {
    ...schemaWithContract,
    'x-nomad-widget': marker,
    ...(accept !== undefined ? {accept} : {}),
  }
}
