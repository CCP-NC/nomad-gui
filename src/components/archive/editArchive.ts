import {ArchiveEditParams} from '../../api/mutations'
import {MSectionResponse} from '../../models/graphResponseModels'
import {getSectionDefinition, resolveRef} from '../../utils/metainfo'
import {ArchiveChangeWithOldValue} from './useArchive'

type NomadMetainfo = Record<string, unknown>

function serializeMDef(
  value: MSectionResponse['m_def'],
): string | Record<string, unknown> | undefined {
  if (!value) {
    return undefined
  }
  if (typeof value === 'string') {
    return value
  }
  return value.m_ref as string | undefined
}

function getNomadMetainfo(): NomadMetainfo | undefined {
  return (window as unknown as {nomadMetainfo?: unknown})?.nomadMetainfo as
    | NomadMetainfo
    | undefined
}

function getIdentifierCandidates(identifier: string): string[] {
  return identifier.startsWith('/')
    ? [identifier, identifier.slice(1)]
    : [identifier, `/${identifier}`]
}

function lookupMetainfoField(
  identifier: string,
  field: 'definition_id' | 'name',
): string | undefined {
  const nomadMetainfo = getNomadMetainfo()
  if (!nomadMetainfo) {
    return undefined
  }

  for (const candidate of getIdentifierCandidates(identifier)) {
    const direct = nomadMetainfo[candidate] as
      | {definition_id?: string; name?: string}
      | undefined
    if (typeof direct?.[field] === 'string') {
      return direct[field]
    }
    try {
      const byRef = resolveRef(candidate, nomadMetainfo as never) as
        | {definition_id?: string; name?: string}
        | undefined
      if (typeof byRef?.[field] === 'string') {
        return byRef[field]
      }
    } catch {
      // Try next candidate.
    }
  }

  return undefined
}

/**
 * Converts a metainfo schema reference path to a backend-resolvable qualified name.
 * Example: `metainfo/pkg/section_definitions/15` + `Dopant` => `pkg.Dopant`.
 */
function toQualifiedNameFromMetainfoRef(
  identifier: string | undefined,
  sectionName?: string,
): string | undefined {
  if (!identifier || !sectionName) {
    return undefined
  }
  const match = identifier.match(
    /^\/?metainfo\/(.+)\/section_definitions\/\d+$/,
  )
  if (!match) {
    return undefined
  }
  return `${match[1]}.${sectionName}`
}

function lookupDefinitionId(identifier: string): string | undefined {
  try {
    const resolved = getSectionDefinition(identifier)
    const definitionId = (
      resolved?.m_raw as {definition_id?: string} | undefined
    )?.definition_id
    if (definitionId) {
      return definitionId
    }
  } catch {
    // Fall through to direct metainfo lookups.
  }
  return lookupMetainfoField(identifier, 'definition_id')
}

function lookupSectionName(identifier: string): string | undefined {
  try {
    const resolved = getSectionDefinition(identifier) as {name?: string}
    if (resolved?.name) {
      return resolved.name
    }
  } catch {
    // Fall through to direct metainfo lookups.
  }
  return lookupMetainfoField(identifier, 'name')
}

/**
 * Extracts a stable section definition id from any client-side m_def shape.
 */
function getDefinitionId(value: MSectionResponse['m_def']): string | undefined {
  if (!value) {
    return undefined
  }
  if (typeof value === 'string') {
    return lookupDefinitionId(value)
  }

  const resolvedMDef = value as {
    m_raw?: {definition_id?: string}
    m_def_id?: string
    m_ref?: string
  }
  return (
    resolvedMDef.m_raw?.definition_id ||
    resolvedMDef.m_def_id ||
    (resolvedMDef.m_ref ? lookupDefinitionId(resolvedMDef.m_ref) : undefined)
  )
}

/**
 * Produces a backend-resolvable `m_def` string for edit payloads.
 * Preference order: definition id -> derived qualified name -> serialized m_ref/string.
 */
function getBackendResolvableMDef(
  value: MSectionResponse['m_def'],
): string | undefined {
  const definitionId = getDefinitionId(value)
  if (definitionId) {
    return definitionId
  }
  if (typeof value === 'string') {
    const sectionName = lookupSectionName(value)
    const qualifiedName = toQualifiedNameFromMetainfoRef(value, sectionName)
    if (qualifiedName) {
      return qualifiedName
    }
  } else if (value && typeof value === 'object') {
    const objectDef = value as {m_ref?: string; name?: string}
    const sectionName =
      objectDef.name || lookupSectionName(objectDef.m_ref || '')
    const qualifiedName = toQualifiedNameFromMetainfoRef(
      objectDef.m_ref,
      sectionName,
    )
    if (qualifiedName) {
      return qualifiedName
    }
  }
  const serializedMDef = serializeMDef(value)
  if (typeof serializedMDef === 'string') {
    return serializedMDef
  }
  return undefined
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

    if (newValue?.m_def) {
      const definitionId =
        (newValue as {m_def_id?: string}).m_def_id ||
        getDefinitionId(newValue.m_def)
      const backendMDef =
        definitionId || getBackendResolvableMDef(newValue.m_def)
      apiChange.new_value = {
        ...newValue,
        ...(backendMDef ? {m_def: backendMDef} : {}),
      }
      if (definitionId) {
        ;(apiChange.new_value as MSectionResponse).m_def_id = definitionId
      }
    }

    if ('oldValue' in apiChange) {
      delete apiChange.oldValue
    }

    return apiChange
  })
}
