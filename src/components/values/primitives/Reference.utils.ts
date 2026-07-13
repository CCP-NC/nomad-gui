import {Api} from '../../../api/ApiContext'
import {
  createEntryUrl,
  normalizeNomadUrl,
  refType,
  relativizeNomadUrl,
  resolveNomadUrl,
  resolveNomadUrlNoThrow,
} from '../../../legacy/utils'
import {GraphRequest} from '../../../models/graphRequestModels'
import {EntryResponse} from '../../../models/graphResponseModels'
import {
  Section,
  getSectionDefinition,
  getSectionDefinitionId,
  quantityMDef,
  subSectionMDef,
} from '../../../utils/metainfo'
import {
  getCachedSchemaPackages,
  getSchemaPackageOwner,
  getUploadedCreateDefinition,
} from '../../../utils/schemaPackages'
import {tryGetDefinition} from '../../archive/useArchive'
import {
  QuantitySelectOptions,
  SectionSelectOptions,
  SelectOptions,
} from '../../navigation/useSelect'

/**
 * Returns a qualified name from a metainfo reference and section name.
 */
export function toQualifiedNameFromMetainfoRef(
  identifier: string | undefined,
  sectionName?: string,
): string | undefined {
  if (!identifier) return undefined
  if (!identifier.includes('/')) {
    const normalized = identifier.includes('@')
      ? identifier.split('@')[0]
      : identifier
    if (!sectionName) return undefined
    return normalized.endsWith(`.${sectionName}`)
      ? normalized
      : `${normalized}.${sectionName}`
  }
  if (!sectionName) return undefined
  const match = identifier.match(
    /^\/?metainfo\/(.+)\/section_definitions\/[^/]+$/,
  )
  return match ? `${match[1]}.${sectionName}` : undefined
}

/**
 * Checks if a section definition inherits from or is exactly the same as another.
 */
export function isInstanceOf(
  child: string | Section | undefined,
  parent: string | Section | undefined,
): boolean {
  if (!child || !parent) return false
  const childSection =
    typeof child === 'string' ? resolveDefinition(child) : child
  const parentSection =
    typeof parent === 'string' ? resolveDefinition(parent) : parent

  if (!childSection || !parentSection) return false

  const getIdentityKeys = (s: Section) => {
    const keys = new Set<string>()
    const add = (id: unknown) => {
      if (typeof id !== 'string') return
      const n = id.replace(/^[#/]+/, '')
      keys.add(n)
      if (n.includes('@')) keys.add(n.split('@')[0])
    }
    add(s.m_def)
    add(s.m_raw?.m_def)
    add(s.m_raw?.definition_id)
    add(s.m_raw?.qualified_name)
    return keys
  }

  const parentKeys = getIdentityKeys(parentSection)
  const childKeys = getIdentityKeys(childSection)
  if ([...childKeys].some((k) => parentKeys.has(k))) return true

  return (
    childSection.all_base_sections?.some((base) =>
      [...getIdentityKeys(base)].some((k) => parentKeys.has(k)),
    ) || false
  )
}

/**
 * Common entry point for resolving a definition identifier into a full Section object.
 */
export function resolveDefinition(
  identifier: string | Section | undefined,
): Section | undefined {
  if (!identifier) return undefined
  if (typeof identifier === 'object') {
    if (identifier.m_resolved || identifier.all_properties) return identifier
    identifier =
      identifier.m_def || (identifier as {definition_id?: string}).definition_id
  }
  if (typeof identifier !== 'string') return undefined
  try {
    return getSectionDefinition(identifier)
  } catch {
    return undefined
  }
}

/**
 * Extracts a human-readable label for a section definition.
 */
function getChoiceLabel(sectionOrId: string | Section): string {
  const section = resolveDefinition(sectionOrId)
  if (!section) return typeof sectionOrId === 'string' ? sectionOrId : ''
  return (
    (section.m_raw?.label as string) ||
    section.label ||
    section.name ||
    section.m_def ||
    ''
  )
}

/**
 * Returns the qualified name for a section definition if available.
 */
function getSectionQualifiedName(
  sectionOrId: string | Section | undefined,
): string | undefined {
  const section = resolveDefinition(sectionOrId)
  if (!section) return undefined
  return (
    (section.m_raw?.qualified_name as string) ||
    (section.m_raw?.qualifiedName as string) ||
    (section.m_raw?._qualifiedName as string) ||
    (section.m_raw?.definition_id as string)
  )
}

/**
 * Returns the identifier used for creating a new section of this type.
 */
export function getCreateDefinition(sectionOrId: string | Section): string {
  const section = resolveDefinition(sectionOrId)
  if (!section) return typeof sectionOrId === 'string' ? sectionOrId : ''

  const customSchemaOwner = getSchemaPackageOwner(section)
  const schemaPackage = customSchemaOwner
    ? getCachedSchemaPackages().find(
        (candidate) => candidate.entryId === customSchemaOwner.entryId,
      )
    : undefined
  if (schemaPackage) {
    return getUploadedCreateDefinition(schemaPackage, section)
  }

  return (section.m_raw?.qualified_name as string) || section.m_def
}

export function getCreateDefinitionId(sectionOrId: string | Section) {
  const section = resolveDefinition(sectionOrId)
  return section ? getSectionDefinitionId(section) : undefined
}

/**
 * Generates the list of valid sub-types that can be created for a given base definition.
 */
export function getChoiceDefinitions(
  baseDefinitionOrId?: string | Section,
  getInheritingSections?: (base: Section) => Section[],
) {
  const resolvedBase = resolveDefinition(baseDefinitionOrId)
  if (!resolvedBase) return undefined

  let entryDataRef: string | undefined
  try {
    entryDataRef = getSectionDefinition('nomad.datamodel.data.EntryData').m_def
  } catch {
    entryDataRef = undefined
  }

  const inheriting = getInheritingSections
    ? getInheritingSections(resolvedBase)
    : []

  return [resolvedBase, ...inheriting]
    .filter((definition) => {
      if (!isInstanceOf(definition, resolvedBase)) return false
      return entryDataRef ? isInstanceOf(definition, entryDataRef) : true
    })
    .map((definition) => ({
      label: getChoiceLabel(definition),
      definitionUrl: definition.m_def,
      createDefinition: getCreateDefinition(definition),
      definitionId: getCreateDefinitionId(definition),
      _key: getSectionQualifiedName(definition) || definition.m_def,
    }))
    .filter(
      (choice, index, all) =>
        all.findIndex((c) => c._key === choice._key) === index &&
        all.findIndex(
          (c) =>
            (c.label || '').trim().toLowerCase() ===
            (choice.label || '').trim().toLowerCase(),
        ) === index,
    )
    .map(({_key, ...choice}) => choice)
}

type ParsedNomadUrl = {
  type?: string
  isResolved?: boolean
  entryId?: string
  path?: string
}

const projectArchivePathPattern =
  /^\/projects\/([^/]+)\/entries\/([^/]+)\/archive(?:\/(.*))?$/

function convertArchiveRouteToApiUrl(
  selectedPath: string,
  deploymentUrl: string,
): string | undefined {
  const match = selectedPath.match(projectArchivePathPattern)
  if (!match) {
    return undefined
  }

  const [, uploadId, entryId, archivePath] = match
  const path = archivePath ? `/${archivePath.replace(/^\/+/, '')}` : undefined

  return createEntryUrl(deploymentUrl, uploadId, entryId, path)
}

export async function relativizeReferenceSelection(
  selectedPath: string,
  initialPath: string,
): Promise<string> {
  const resolvedInitial = await resolveNomadUrl(initialPath)
  const deploymentUrl = resolvedInitial.deploymentUrl
  const uploadId = resolvedInitial.uploadId
  const entryId = resolvedInitial.entryId

  if (!deploymentUrl || !uploadId || !entryId) {
    throw new Error(
      `Expected initial path to resolve to an archive entry, got ${initialPath}.`,
    )
  }

  const absoluteSelection =
    convertArchiveRouteToApiUrl(selectedPath, deploymentUrl) ||
    (await normalizeNomadUrl(await resolveNomadUrl(selectedPath, initialPath)))

  return relativizeNomadUrl(absoluteSelection, deploymentUrl, uploadId, entryId)
}

export async function validateReferenceValue(
  value: string | undefined,
  initialPath: string,
  selectOptions?: SelectOptions,
  api?: Pick<Api, 'graph'>,
): Promise<string | undefined> {
  if (!value) {
    return undefined
  }

  const resolvedUrl = (await resolveNomadUrlNoThrow(
    value,
    initialPath,
  )) as ParsedNomadUrl | null

  if (!resolvedUrl?.isResolved) {
    return `Could not resolve the url ${value}`
  }

  if (
    resolvedUrl.type !== refType.archive &&
    resolvedUrl.type !== refType.metainfo
  ) {
    return `Expected archive or metainfo reference, got ${resolvedUrl.type} type for ${value}`
  }

  if (!selectOptions || selectOptions.entity === 'file' || !api) {
    return undefined
  }

  if (!resolvedUrl.entryId || !resolvedUrl.path) {
    return `Expected archive reference with a target path for ${value}`
  }

  const graphResponse = await api.graph(
    {
      entries: {
        [resolvedUrl.entryId]: {
          archive: {
            m_def: '*',
          },
        },
      },
    } as unknown as GraphRequest,
    {noLoading: true},
  )
  const archive = (
    graphResponse.entries?.[resolvedUrl.entryId] as EntryResponse
  )?.archive
  const definition = archive
    ? tryGetDefinition(archive, resolvedUrl.path.replace(/^\/+/, ''))
    : undefined

  if (!definition) {
    return `Could not resolve the target path ${resolvedUrl.path} for ${value}`
  }

  const [sectionDefinition, propertyDefinition] = definition

  if (selectOptions.entity === 'section') {
    if ((propertyDefinition?.m_def as string | undefined) !== subSectionMDef) {
      return `Expected section reference, got ${propertyDefinition?.m_def || 'unknown'} target for ${value}`
    }
    const expectedDefinition = (selectOptions as SectionSelectOptions)
      .sectionDefinition
    const actualDefinition = (
      propertyDefinition as {sub_section?: {m_def?: string} | string}
    )?.sub_section
    const actualDefinitionRef =
      typeof actualDefinition === 'string'
        ? actualDefinition
        : actualDefinition?.m_def

    if (
      expectedDefinition &&
      actualDefinitionRef &&
      !isInstanceOf(actualDefinitionRef, expectedDefinition)
    ) {
      return `Expected section definition ${expectedDefinition}, got ${actualDefinitionRef}`
    }
  }

  if (selectOptions.entity === 'quantity') {
    if ((propertyDefinition?.m_def as string | undefined) !== quantityMDef) {
      return `Expected quantity reference, got ${propertyDefinition?.m_def || 'unknown'} target for ${value}`
    }
    const expectedDefinition = (selectOptions as QuantitySelectOptions)
      .quantityDefinition
    const actualDefinition = propertyDefinition as {m_parent_index?: number}
    const rawMDef = sectionDefinition?.m_raw?.m_def
    const rawSectionDef =
      typeof sectionDefinition?.m_def === 'string'
        ? sectionDefinition.m_def
        : (sectionDefinition?.m_def as {m_def?: string} | undefined)?.m_def ||
          (typeof rawMDef === 'string' ? rawMDef : undefined)
    const normalizedSectionDefinition = rawSectionDef?.replace(
      /^\/+/,
      '',
    )
    const actualDefinitionUrl =
      typeof actualDefinition.m_parent_index === 'number' &&
      normalizedSectionDefinition
        ? `${normalizedSectionDefinition}/quantities/${actualDefinition.m_parent_index}`
        : undefined
    if (
      expectedDefinition &&
      actualDefinitionUrl &&
      actualDefinitionUrl !== expectedDefinition.replace(/^\/+/, '')
    ) {
      return `Expected quantity definition ${expectedDefinition}, got ${actualDefinitionUrl}`
    }
  }

  return undefined
}
