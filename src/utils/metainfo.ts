import {isObject, isPlainObject} from 'lodash-es'

import {
  GraphResponse,
  MDefResponse,
  MSectionResponse,
} from '../models/graphResponseModels'
import {JSONObject, JSONValue} from './types'
import {assert} from './utils'

export type {GraphResponse, MDefResponse, MSectionResponse}

export const metainfoDataTypePackage = 'nomad.metainfo.data_type'
export const hdf5DataTypePackage = 'nomad.datamodel.hdf5'
export const quantityMDef = 'nomad.metainfo.metainfo.Quantity'
export const plotlyFigureQuantityMDef =
  'nomad.datamodel.metainfo.plot.PlotlyFigureQuantity'
export const sectionMDef = 'nomad.metainfo.metainfo.Section'
export const subSectionMDef = 'nomad.metainfo.metainfo.SubSection'

export type Package = {
  // List of all sections defined in this package
  section_definitions: {
    [namd: string]: Section
  }
}

export type Category = {
  m_def: string
  name: string
  label?: string
  more?: DefinitionMore
  categories: Category[]
}

export type Section = {
  m_raw: MSectionResponse
  m_resolved: boolean
  m_def: string
  m_def_requested?: string
  external_definition_reference?: string
  m_annotations?: SectionAnnotations
  name: string
  label?: string
  more?: DefinitionMore
  // The base sections
  base_sections: Section[]
  // The categories this section belongs to
  categories?: Category[]
  // The quantities that are defined directly in this section
  quantities: Quantity[]
  // The sub sections that are defined directly in this section
  sub_sections: SubSection[]
  // The sub sections that are defined in this section or any of its base sections
  all_base_sections: Section[]
  // The quantities that are defined in this section or any of its base sections
  all_quantities: {
    [name: string]: Quantity
  }
  // The sub sections that are defined in this section or any of its base sections
  all_sub_sections: {
    [name: string]: SubSection
  }
  // The sub sections and quantities that are defined in this section or any of its base sections
  all_properties: {
    [name: string]: Property
  }
}

export type MDef = {
  more?: {label: string; required?: boolean; recommended?: boolean}
  label?: string
  name: string
  m_type?: 'quantity' | 'sub_section'
  m_def: string
  m_annotations?: QuantityAnnotations
}

export type DefinitionMore = {
  label?: string
  label_quantity?: string
  [key: string]: unknown
}

type RegexFlags = 'i' | 'g' | 'm' | 's' | 'u' | 'y'

export type Pattern = {
  regex: string
  flags?: RegexFlags
  message?: string
}

export type QuantityAnnotations = {
  display?: Record<string, unknown>[]
  eln?: (Record<string, unknown> & {
    label?: string
    required?: boolean
    recommended?: boolean
    minValue?: number
    maxValue?: number
    pattern?: Pattern
  })[]
}

export type Filter = {
  include?: string[]
  exclude?: string[]
}

export type SectionAnnotations = {
  display?: {
    label?: string
    order?: string[]
    visible?: Filter
    editable?: Filter
  }[]
  eln?: {
    label?: string
    hide?: string[]
    properties?: {
      order?: string[]
      visible?: Filter
      editable?: Filter
    }
  }[]
  schema?: {
    enabled?: boolean
    label?: string
    description?: string
  }[]
  template?: Record<string, unknown>[]
}

export type Quantity = MDef & {
  m_def: typeof quantityMDef | typeof plotlyFigureQuantityMDef
  m_parent_index?: number
  /** Client-side reference to this quantity's declaring section. */
  definition_reference?: string
  type: Type
  shape: (string | number | '*')[]
  required?: boolean
  recommended?: boolean
  unit?: string
  variable?: boolean
  flexible_unit?: boolean
}

export type SubSection = MDef & {
  m_def: typeof subSectionMDef
  m_parent_index?: number
  repeats: boolean
  sub_section: Section
}

export type Property = Quantity | SubSection

export type PythonType = {
  type_kind: 'python'
  type_data: 'str' | 'int' | 'float' | 'bool'
}
export type NumpyType = {
  type_kind: 'numpy'
  type_data: string
}
export type CustomType<TypeData = unknown> = {
  type_kind: 'custom'
  type_data: TypeData
  // Underlying primitive dtype for custom types that wrap one (e.g. the
  // nomad-simulations bounded numeric types carry `"float"` / `"int"`). Absent
  // for semantic custom types (Datetime, URL, JSON, …).
  type_dtype?: string
}
export type ReferenceType = {
  type_kind: 'reference'
  type_data: Section
}
export type QuantityReferenceType = {
  type_kind: 'quantity_reference'
  type_data: string
}
export type EnumType = {
  type_kind: 'enum'
  type_data: string[]
}
export type UserType = {
  type_kind: 'User' | 'Author'
  type_data?: string
}
export type Type =
  | PythonType
  | NumpyType
  | CustomType
  | ReferenceType
  | QuantityReferenceType
  | EnumType
  | UserType

const fetchedMetainfoCachePrefix = '__fetched_metainfo__'
const cachedMetainfoScopes = new Map<string, JSONObject>()
let metainfoScopeEpoch = 0
const fetchedMetainfoOwners = new Map<
  string,
  {entryId?: string; uploadId?: string}
>()
// Definition ids the `/metainfo/:definitionId` lookup answered with 404: they are not backed
// by any package, so re-requesting them on every single graph response is pure waste.
// Transient failures are deliberately not recorded here so they stay retryable.
const notFoundMetainfoDefinitions = new Set<string>()
const maxCachedMetainfoScopes = 32
const definitionIdPattern = /^[a-f0-9]{40}$/i

function mergeJSONObject(target: JSONObject, source: JSONObject): JSONObject {
  const merged: JSONObject = {...target}

  for (const [key, sourceValue] of Object.entries(source)) {
    const targetValue = merged[key]
    merged[key] =
      isPlainObject(targetValue) && isPlainObject(sourceValue)
        ? mergeJSONObject(targetValue as JSONObject, sourceValue as JSONObject)
        : sourceValue
  }

  return merged
}

function mergeMetainfoScopes(base: JSONObject, scopes: JSONObject[]) {
  const cachedFallbacks = scopes.reduce(
    (result, scope) => mergeJSONObject(result, scope),
    {},
  )
  return mergeJSONObject(cachedFallbacks, base)
}

function getDefinitionReferenceValue(value: unknown): string | undefined {
  if (typeof value === 'string') {
    return value
  }

  if (!isObject(value)) {
    return undefined
  }

  const definition = value as JSONObject & {
    m_def?: string
    qualified_name?: string
    qualifiedName?: string
    m_def_id?: string
    definition_id?: string
  }
  const definitionId =
    definition.m_def_id || definition.definition_id || undefined
  const qualifiedName = definition.qualified_name || definition.qualifiedName

  if (qualifiedName && definitionId) {
    return `${qualifiedName}@${definitionId}`
  }
  if (qualifiedName) {
    return qualifiedName
  }
  if (definitionId) {
    return definitionId
  }
  if (typeof definition.m_def === 'string') {
    return definition.m_def
  }

  return undefined
}

export function isResolvedSection(value: unknown): value is Section {
  return !!(
    isObject(value) &&
    'm_raw' in value &&
    'all_properties' in value &&
    'all_sub_sections' in value
  )
}

export function isUsableSectionDefinition(value: unknown): boolean {
  const section = value as Section | undefined
  return !!(
    isResolvedSection(value) ||
    section?.m_resolved ||
    Object.keys(section?.all_properties || {}).length > 0 ||
    Object.keys(section?.all_sub_sections || {}).length > 0
  )
}

export function isSectionDefinitionObject(value: unknown): value is JSONObject {
  if (!isObject(value)) {
    return false
  }

  const objectValue = value as JSONObject
  const mDefRef = getDefinitionReferenceValue(objectValue.m_def)

  return Boolean(
    Array.isArray(objectValue.base_sections) ||
    Array.isArray(objectValue.quantities) ||
    Array.isArray(objectValue.sub_sections) ||
    mDefRef === sectionMDef ||
    mDefRef === '/metainfo/nomad.metainfo/section_definitions/Section',
  )
}

function walkObjects(
  value: unknown,
  visitor: (item: JSONObject, path: string[]) => void,
  shouldDescend: (item: JSONObject, path: string[]) => boolean = () => true,
) {
  const path: string[] = []
  const visited = new WeakSet<object>()

  const visit = (current: unknown) => {
    if (!isObject(current) || visited.has(current)) return
    visited.add(current)

    const objectValue = current as JSONObject
    visitor(objectValue, path)
    if (!shouldDescend(objectValue, path)) return

    for (const [key, child] of Object.entries(objectValue)) {
      if (Array.isArray(child)) {
        for (let index = 0; index < child.length; index++) {
          const item = child[index]
          if (!isObject(item)) continue
          path.push(key, `${index}`)
          visit(item)
          path.pop()
          path.pop()
        }
      } else if (isObject(child)) {
        path.push(key)
        visit(child)
        path.pop()
      }
    }
  }

  visit(value)
}

function createDefinitionPath(path: string[]) {
  return path.join('/').replace(/^[#/]+/, '')
}

function getExternalDefinitionReference(
  reference: unknown,
): string | undefined {
  if (typeof reference !== 'string') return undefined

  const normalized = reference.replace(/^[#/]+/, '')
  if (!normalized.startsWith('entry_id:')) return undefined

  // The version suffix identifies the schema package, but is not part of the
  // legacy client-facing declaration reference.
  return normalized.replace(/@[^/]+$/, '')
}

function getFetchedMetainfoOwner(canonicalKey: string) {
  const match = canonicalKey.match(
    new RegExp(`^${fetchedMetainfoCachePrefix}/([^/]+)/`),
  )
  return match ? fetchedMetainfoOwners.get(match[1]) : undefined
}

function resetMetainfoCaches(metainfo: Metainfo) {
  metainfo.resolvedSections = {}
  metainfo.resolvedCategories = {}
  metainfo.aliasIndex = undefined
  metainfo.cacheVersion += 1
}

/**
 * Package definitions are keyed by `qualified_name@<40 hex id>`. Those ids are
 * stable for the session. Positional response paths such as
 * `section_definitions/0` are not: the same path points at a different
 * definition in every graph response.
 */
function isReusableDefinitionKey(key: string) {
  const atIndex = key.lastIndexOf('@')
  if (atIndex <= 0) return false
  return definitionIdPattern.test(key.slice(atIndex + 1))
}

function resolveLocalDefinitionReference(
  reference: string | JSONObject,
  containingDefinitionKey: string,
): string | JSONObject {
  if (typeof reference !== 'string') {
    return reference
  }

  const localPath = reference.replace(/^#?\//, '')
  if (!localPath.startsWith('definitions/')) {
    return reference
  }

  const definitionsSegmentMatch =
    containingDefinitionKey.match(/(^|\/)definitions\//)
  if (definitionsSegmentMatch?.index !== undefined) {
    const definitionsIndex =
      definitionsSegmentMatch.index + definitionsSegmentMatch[1].length
    return `${containingDefinitionKey.slice(0, definitionsIndex)}${localPath}`
  }

  const packageSectionMatch = containingDefinitionKey.match(
    /(^|\/)section_definitions\//,
  )
  if (packageSectionMatch?.index !== undefined) {
    const packageRootEnd =
      packageSectionMatch.index + packageSectionMatch[1].length
    return `${containingDefinitionKey.slice(
      0,
      packageRootEnd,
    )}${localPath.slice('definitions/'.length)}`
  }

  return localPath
}

function collectDefinitionReferences(value: unknown): Map<string, Set<string>> {
  const referencesByDefinitionId = new Map<string, Set<string>>()

  const isSchemaDefinitionPath = (path: string[]) => {
    if (path[0] === 'metainfo') {
      return true
    }
    return path.some(
      (segment, index) =>
        segment === 'archive' && path[index + 1] === 'definitions',
    )
  }

  const isInheritedArchivePath = (path: string[]) => {
    const archiveIndex = path.lastIndexOf('archive')
    const archiveBranch = path[archiveIndex + 1]
    return (
      archiveIndex !== -1 &&
      archiveBranch !== undefined &&
      !['data', 'metadata', 'definitions'].includes(archiveBranch)
    )
  }

  const addDefinitionReference = (identifier: string | undefined) => {
    if (!identifier) {
      return
    }
    let definitionId: string | undefined
    const atIndex = identifier.lastIndexOf('@')
    if (atIndex !== -1 && atIndex < identifier.length - 1) {
      definitionId = identifier.slice(atIndex + 1)
    } else if (definitionIdPattern.test(identifier)) {
      definitionId = identifier
    }

    if (!definitionId || !definitionIdPattern.test(definitionId)) {
      return
    }

    const references = referencesByDefinitionId.get(definitionId) || new Set()
    references.add(identifier)
    referencesByDefinitionId.set(definitionId, references)
  }

  const collectFromObject = (item: JSONObject, path: string[]) => {
    // Standard archive branches such as run/system/calculation inherit their
    // definitions from EntryArchive and its subsection tree. Historical IDs
    // on those instances are not package lookup targets.
    if (isInheritedArchivePath(path)) {
      return
    }

    // Definition trees contain declaration IDs for quantities, subsections,
    // and other metainfo objects. `/metainfo/:definitionId` can only fetch
    // packages and section definitions, so only collect their actual schema
    // references below.
    if (!isSchemaDefinitionPath(path)) {
      const mDefReference = getDefinitionReferenceValue(item.m_def)
      addDefinitionReference(mDefReference)

      // A standalone `definition_id` is often ordinary response data (for
      // example, layout component configuration or entry metadata). It only
      // identifies the current section when the object also carries an m_def.
      if (mDefReference) {
        const explicitDefinitionId =
          (typeof item.m_def_id === 'string' && item.m_def_id) ||
          (typeof item.definition_id === 'string' && item.definition_id) ||
          undefined
        addDefinitionReference(explicitDefinitionId)
      }
    }

    const baseSections = item.base_sections
    if (Array.isArray(baseSections)) {
      baseSections.forEach((baseSection) => {
        if (typeof baseSection === 'string') {
          addDefinitionReference(baseSection)
        }
      })
    }

    const subSections = item.sub_sections
    if (Array.isArray(subSections)) {
      subSections.forEach((subSection) => {
        if (!isObject(subSection)) {
          return
        }
        const subSectionObject = subSection as JSONObject
        addDefinitionReference(
          getDefinitionReferenceValue(subSectionObject.sub_section),
        )
      })
    }

    const quantities = item.quantities
    if (Array.isArray(quantities)) {
      quantities.forEach((quantity) => {
        if (!isObject(quantity)) {
          return
        }
        const type = (quantity as JSONObject).type
        if (
          isObject(type) &&
          !Array.isArray(type) &&
          typeof type.type_data === 'string'
        ) {
          addDefinitionReference(type.type_data)
        }
      })
    }
  }

  walkObjects(value, collectFromObject, (_item, path) => {
    const parentKey = path[path.length - 2]
    const key = path[path.length - 1]
    // `archive/metadata` is EntryMetadata: its definition ids are search index
    // bookkeeping, never package lookup targets.
    const isArchiveMetadata = parentKey === 'archive' && key === 'metadata'
    const isEntryMetadata =
      key === 'metadata' && path[path.length - 3] === 'entries'
    // NOTE: `archive/data` is descended into. A section nested in custom schema data
    // may declare a subtype that its parent subsection definition does not describe
    // (`m_def: 'entry_id:<entry id>.<name>@<definition id>'`). With `m_def_format:
    // 'short'` the API sends only that identifier, so the client has to fetch the
    // package itself. Otherwise the definition stays unresolved and resolveAllMDefs
    // silently substitutes the parent's declared type.
    // The number of requests stays bounded by the "resolves nowhere" filter in
    // resolveGraphResponseMDefs: the bundled metainfo is keyed by
    // `qualified_name@definition_id`, so every installed definition already resolves
    // locally and only entry local schemas are actually fetched.
    return !(
      isArchiveMetadata ||
      isInheritedArchivePath(path) ||
      isEntryMetadata
    )
  })

  return referencesByDefinitionId
}

/**
 * Resolves a reference to a section within the given data structure.
 */
export function resolveRef(
  ref: string | JSONObject,
  metainfo: GraphResponse,
): JSONObject {
  if (typeof ref === 'object') return ref
  const refSegments = ref.split('/').filter((segment) => segment !== '')
  return refSegments.reduce((current: JSONObject, key) => {
    return current?.[key] as JSONObject
  }, metainfo as JSONObject)
}

/**
 * Resolves a section definition by exact key lookup in the metainfo data.
 *
 * Note: `name@latest` fallback is intentionally not handled here. It lives on
 * `Metainfo.resolveDef` which has access to the sidecar alias data — the
 * standalone function only sees the (clean) primary data.
 */
export function resolveDefinitionFromData(
  identifier: string | JSONObject,
  metainfo: GraphResponse,
): JSONObject {
  // Already resolved
  if (typeof identifier === 'object') return identifier
  const direct = (metainfo as JSONObject)[identifier] as JSONObject | undefined
  if (direct) {
    return direct
  }
  return resolveRef(identifier, metainfo)
}

/**
 * Sidecar bundle holding `name@latest` aliases as a separate, parallel data
 * object — kept out of the primary metainfo data so that direct iteration of
 * `Metainfo.data` does not see synthetic entries or duplicates.
 */
export type LatestAliases = {
  // Definitions keyed by `name@latest`.
  data: JSONObject
  // Map from `name@latest` to the real underlying key, so resolved sections
  // can report the actual identifier rather than `@latest`.
  toReal: Map<string, string>
}

/**
 * Builds a `LatestAliases` sidecar from a metainfo data object without
 * mutating it. For each key formatted as `name@<tag>` (where the tag is not
 * `latest`), an entry `name@latest` is added to the sidecar pointing at the
 * same definition. When multiple definitions share the same name, the last
 * one encountered in iteration order wins.
 */
export function buildLatestAliases(data: JSONObject): LatestAliases {
  const aliasData: JSONObject = {}
  const toReal = new Map<string, string>()
  for (const key of Object.keys(data)) {
    const atIndex = key.lastIndexOf('@')
    if (atIndex <= 0) continue
    const tag = key.slice(atIndex + 1)
    if (!tag || tag === 'latest') continue
    const latestKey = key.slice(0, atIndex) + '@latest'
    aliasData[latestKey] = data[key]
    toReal.set(latestKey, key)
  }
  return {data: aliasData, toReal}
}

function isNullish<T>(value: T): boolean {
  return value !== undefined && value !== null
}

/**
 * Given a section fills in all_base_sections, all_quantities, all_sub_sections and
 * all_properties by taking into account the base sections.
 */
export function fillSection(section: Section) {
  // Collect all base sections recursively
  const allBaseSections: Section[] = []
  const visitedSections = new Set<string>()

  const collectBaseSections = (currentSection: Section) => {
    if (visitedSections.has(currentSection.m_def)) {
      return
    }
    visitedSections.add(currentSection.m_def)

    for (const baseSection of currentSection.base_sections || []) {
      collectBaseSections(baseSection)
      if (!allBaseSections.includes(baseSection)) {
        allBaseSections.push(baseSection)
      }
    }
  }

  collectBaseSections(section)

  // Collect all quantities with child precedence
  const allQuantities: {[name: string]: Quantity} = {}

  // Merge base sections from distant ancestors to nearest ancestors so nearer
  // bases override farther ones, then let the current section override all.
  for (const baseSection of allBaseSections) {
    for (const quantity of baseSection.quantities || []) {
      allQuantities[quantity.name] = {...quantity, m_type: 'quantity'}
    }
  }

  // Override with current section's quantities
  for (const quantity of section.quantities || []) {
    allQuantities[quantity.name] = {...quantity, m_type: 'quantity'}
  }

  // Collect all sub sections with child precedence
  const allSubSections: {[name: string]: SubSection} = {}

  // Apply the same precedence rules as quantities.
  for (const baseSection of allBaseSections) {
    for (const subSection of baseSection.sub_sections || []) {
      allSubSections[subSection.name] = {...subSection, m_type: 'sub_section'}
    }
  }

  // Override with current section's sub sections
  for (const subSection of section.sub_sections || []) {
    allSubSections[subSection.name] = {...subSection, m_type: 'sub_section'}
  }

  // Combine quantities and sub sections into all properties
  const allProperties: {[name: string]: Property} = {
    ...allQuantities,
    ...allSubSections,
  }

  // Update the section with all collected data
  section.all_base_sections = allBaseSections
  section.all_quantities = allQuantities
  section.all_sub_sections = allSubSections
  section.all_properties = allProperties
}

const lazySectionKeys = [
  'all_base_sections',
  'all_quantities',
  'all_sub_sections',
  'all_properties',
] as const

/**
 * Installs lazy getters for the derived/cyclic referenced `all_*` collections that run `fillSection`
 * on first access instead of eagerly during resolution.
 */
function defineLazySectionProperties(section: Section) {
  const target = section as unknown as Record<string, unknown>
  let filled = false
  const ensureFilled = () => {
    if (filled) return
    filled = true
    // Drop the getters so `fillSection` can assign plain values back onto the section.
    for (const key of lazySectionKeys) {
      delete target[key]
    }
    fillSection(section)
  }
  for (const key of lazySectionKeys) {
    Object.defineProperty(section, key, {
      configurable: true,
      enumerable: true,
      get() {
        ensureFilled()
        return target[key]
      },
    })
  }
}

/**
 * Provides functionality to interpret metainfo and archive data that is retrieved from
 * the API or given as a static file.
 *
 * A Metainfo instance can be used to resolve definitions identified by their m_def into
 * complete definition objects by using the resolveSectionDef method. When this method is
 * used it will find the "raw" definition stored in the "data" attribute and then
 * construct a full Section object with all base sections, quantities and sub sections.
 * This object is then cached for later usage in the "resolvedSections" attribute. This
 * approach makes sure that we don't spend too startup time in resolving all definitions
 * beforehand, but only do it when the data is needed and cache it for the session
 * duration.
 *
 */
export class Metainfo {
  data: GraphResponse
  parent?: Metainfo
  /** Incremented whenever the underlying data-derived caches are invalidated. */
  cacheVersion: number
  resolvedSections: {
    [ref: string]: Section
  }
  resolvedCategories: {
    [ref: string]: Category
  }
  aliasIndex: Map<string, string> | undefined
  latestAliases: LatestAliases | undefined

  constructor(
    data: JSONObject,
    parent?: Metainfo,
    latestAliases?: LatestAliases,
  ) {
    this.data = data
    this.parent = parent
    this.cacheVersion = 0
    this.resolvedSections = {}
    this.resolvedCategories = {}
    this.aliasIndex = undefined
    this.latestAliases = latestAliases
  }

  private ensureAliasIndex() {
    if (this.aliasIndex) return
    this.aliasIndex = new Map<string, string>()

    walkObjects(this.data, (item, path) => {
      if (!isSectionDefinitionObject(item)) {
        return
      }

      const normalizedKey = createDefinitionPath(path)
      if (!normalizedKey) {
        return
      }

      const section = item as JSONObject & {
        definition_id?: string
        m_def_id?: string
        qualified_name?: string
        qualifiedName?: string
        name?: string
      }
      const atIndex = normalizedKey.lastIndexOf('@')
      if (atIndex !== -1) {
        const pathWithoutTag = normalizedKey.slice(0, atIndex)
        const id = normalizedKey.slice(atIndex + 1)
        this.aliasIndex?.set(pathWithoutTag, normalizedKey)
        this.aliasIndex?.set(id, normalizedKey)
      }

      const definitionId = section.definition_id || section.m_def_id
      if (typeof definitionId === 'string') {
        this.aliasIndex?.set(definitionId, normalizedKey)
      }

      const qualifiedName = section.qualified_name || section.qualifiedName
      if (typeof qualifiedName === 'string') {
        this.aliasIndex?.set(qualifiedName, normalizedKey)
        if (definitionId) {
          this.aliasIndex?.set(
            `${qualifiedName}@${definitionId}`,
            normalizedKey,
          )
        }
      }

      // Match both global `metainfo/.../section_definitions/<SectionName>` and inline
      // upload/entry schema definitions (`archive/definitions/.../section_definitions/<SectionName>`).
      // Also register simple section names (e.g. 'EntryArchive') into the alias index so name lookups
      // resolve deterministically without requiring fully qualified package prefixes.
      const match =
        normalizedKey.match(
          /^(?:metainfo|archive\/definitions)\/(.+)\/section_definitions\/([^/]+)$/,
        ) ||
        normalizedKey.match(/(?:^|\/)([^/]+)\/section_definitions\/([^/]+)$/)
      if (match && section.name) {
        this.aliasIndex?.set(`${match[1]}.${section.name}`, normalizedKey)
        if (!this.aliasIndex?.has(section.name)) {
          this.aliasIndex?.set(section.name, normalizedKey)
        }
        if (section.name === 'EntryArchive') {
          this.aliasIndex?.set('nomad.datamodel.EntryArchive', normalizedKey)
          this.aliasIndex?.set(
            'nomad.datamodel.datamodel.EntryArchive',
            normalizedKey,
          )
        }
      }
    })
  }

  /**
   * Resolves a definition identifier.
   *
   * Resolution order:
   *   1. Exact match on the (normalized) identifier.
   *   2. `name@latest` fallback. The returned `key` is the underlying real
   *      identifier (looked up via `latestToReal`), never `name@latest`.
   *   3. Alias index fallback (qualified names, definition ids, paths).
   *
   * The returned `requestedKey` reflects the (normalized) identifier the
   * caller passed in, so callers can detect fallback by comparing
   * `requestedKey` against `key`.
   */
  resolveDef(
    identifier: string,
  ): {def: JSONObject; key: string; requestedKey: string} | undefined {
    const canonicalKey = identifier.replace(/^[#/]+/, '')
    const data = this.data as JSONObject

    // Exact match
    const exact = data[canonicalKey] as JSONObject
    if (exact)
      return {def: exact, key: canonicalKey, requestedKey: canonicalKey}

    const nested = resolveDefinitionFromData(canonicalKey, this.data)
    if (nested)
      return {def: nested, key: canonicalKey, requestedKey: canonicalKey}

    // `name@latest` fallback (sidecar)
    const atIndex = canonicalKey.lastIndexOf('@')
    if (atIndex > 0 && this.latestAliases) {
      const latestKey = canonicalKey.slice(0, atIndex) + '@latest'
      const latestDef = this.latestAliases.data[latestKey] as JSONObject
      if (latestDef) {
        const realKey = this.latestAliases.toReal.get(latestKey) ?? latestKey
        return {def: latestDef, key: realKey, requestedKey: canonicalKey}
      }
    }

    // Alias lookup fallback
    this.ensureAliasIndex()
    const normalized = identifier.replace(/^[#/]+/, '')
    const defId =
      identifier.lastIndexOf('@') !== -1
        ? identifier.slice(identifier.lastIndexOf('@') + 1)
        : undefined
    const aliasByDefinitionId = defId ? this.aliasIndex?.get(defId) : undefined
    const aliasByNormalized = this.aliasIndex?.get(normalized)
    const aliasByBaseName = this.aliasIndex?.get(normalized.split('@')[0])
    const aliasKey = aliasByDefinitionId || aliasByNormalized || aliasByBaseName

    if (aliasKey) {
      const resolved = resolveDefinitionFromData(aliasKey, this.data)
      if (resolved) {
        const isVersionFallbackAlias = Boolean(
          defId &&
          !aliasByDefinitionId &&
          !aliasByNormalized &&
          aliasByBaseName,
        )
        return {
          def: resolved,
          key: aliasKey,
          requestedKey:
            isVersionFallbackAlias ||
            getExternalDefinitionReference(canonicalKey)
              ? canonicalKey
              : aliasKey,
        }
      }
    }

    return undefined
  }

  private createResolvedSection(
    sectionResponse: JSONObject,
    canonicalKey: string,
    cacheKey: string,
    requestedKey = canonicalKey,
  ): Section {
    const toSection = (section: string | JSONObject): Section =>
      this.resolveSectionDef(
        resolveLocalDefinitionReference(section, canonicalKey),
      )

    const externalSectionReference =
      getExternalDefinitionReference(requestedKey) ||
      getExternalDefinitionReference(sectionResponse.qualified_name) ||
      (() => {
        const owner = getFetchedMetainfoOwner(canonicalKey)
        return owner?.entryId && sectionResponse.name
          ? `entry_id:${owner.entryId}.${sectionResponse.name}`
          : undefined
      })()

    const toQuantity = (quantity: JSONObject): Quantity => {
      assert(quantity && typeof quantity === 'object', 'Invalid quantity.')
      const result = {...quantity} as Quantity
      const parentIndex = result.m_parent_index
      if (
        typeof parentIndex === 'number' &&
        Number.isInteger(parentIndex) &&
        parentIndex >= 0
      ) {
        const externalReference = externalSectionReference
          ? `${externalSectionReference}.${result.name}`
          : undefined
        if (externalReference) {
          result.definition_reference = externalReference
        }
      }
      const type = result.type as JSONObject
      if (type?.type_kind === 'reference') {
        result.type = {
          ...type,
          type_data: this.resolveSectionDef(
            resolveLocalDefinitionReference(
              type.type_data as string,
              canonicalKey,
            ),
          ),
        } as unknown as Type
      }
      return result
    }

    const toSubSection = (subSection: JSONObject): SubSection => {
      return {
        ...subSection,
        sub_section: this.resolveSectionDef(
          resolveLocalDefinitionReference(
            subSection.sub_section as string,
            canonicalKey,
          ),
        ),
      } as SubSection
    }

    const section = {} as Section
    this.resolvedSections[cacheKey] = section
    this.resolvedSections[canonicalKey] = section

    Object.assign(section, {
      m_raw: sectionResponse,
      m_resolved: false,
      m_def: canonicalKey,
      m_def_requested: requestedKey,
      external_definition_reference: externalSectionReference,
      m_annotations: sectionResponse.m_annotations || {},
      label: sectionResponse.label,
      more: sectionResponse.more as DefinitionMore | undefined,
      name: sectionResponse.name,
      base_sections:
        (sectionResponse.base_sections as (string | JSONObject)[])
          ?.filter(isNullish)
          .map(toSection) || [],
      categories:
        (sectionResponse.categories as (string | JSONObject)[])
          ?.filter(isNullish)
          .map((category) => this.resolveCategoryDef(category)) || [],
      quantities:
        (sectionResponse.quantities as JSONObject[])
          ?.filter(isNullish)
          .map(toQuantity) || [],
      sub_sections:
        (sectionResponse.sub_sections as JSONObject[])
          ?.filter(isNullish)
          .map(toSubSection) || [],
    } as Section)

    defineLazySectionProperties(section)

    return section
  }

  resolveCategoryDef(identifier: string | JSONObject): Category {
    if (
      typeof identifier === 'object' &&
      Array.isArray(identifier.categories)
    ) {
      const parents = identifier.categories
      const allResolved = parents.every((category) => {
        return (
          typeof category === 'object' &&
          category !== null &&
          Array.isArray((category as Category).categories) &&
          typeof (category as Category).name === 'string'
        )
      })
      if (allResolved) {
        return identifier as unknown as Category
      }
    }

    const key =
      typeof identifier === 'string'
        ? identifier
        : getDefinitionReferenceValue(identifier) ||
          (typeof identifier.name === 'string' ? identifier.name : 'unknown')

    this.resolvedCategories ??= {}
    if (this.resolvedCategories[key]) {
      return this.resolvedCategories[key]
    }

    if (this.parent?.resolvedCategories?.[key]) {
      return this.parent.resolvedCategories[key]
    }

    const raw =
      typeof identifier === 'object' && !getDefinitionReferenceValue(identifier)
        ? identifier
        : ((this.data as JSONObject)[key] as JSONObject | undefined) ||
          (this.latestAliases?.data[key] as JSONObject | undefined)

    if (!raw && this.parent) {
      return this.parent.resolveCategoryDef(identifier)
    }

    const qualifiedName = key.split('@')[0]
    const category: Category = {
      m_def: key,
      name:
        (raw?.name as string | undefined) ||
        qualifiedName.split('.').pop() ||
        qualifiedName,
      label: (raw?.label as string | undefined) || undefined,
      more: raw?.more as DefinitionMore | undefined,
      categories: [],
    }
    this.resolvedCategories[key] = category

    const parentRefs = (
      (raw?.categories as (string | JSONObject)[] | undefined) || []
    ).filter(isNullish)
    category.categories = parentRefs.map((parent) =>
      this.resolveCategoryDef(parent),
    )

    return category
  }

  /**
   * A helper function to resolve a section identifier and get the section from an API
   * response.
   *
   * @param identifier A definition identifier, e.g. 'nomad.metainfo.Section@12345'
   * @returns The resolved section
   */
  resolveSectionDef(identifier: string | JSONObject): Section {
    if (typeof identifier === 'object') {
      if (isResolvedSection(identifier)) {
        return identifier
      }

      // Graph responses represent compact section definitions as
      // `{m_def: <metainfo path>, m_def_id: <revision>}`. This is a reference
      // wrapper, not a raw Section definition. Resolve its path against the
      // response-local metainfo instead of manufacturing an empty Section from
      // the wrapper itself.
      const isRawSectionDefinition: boolean =
        isSectionDefinitionObject(identifier)
      if (!isRawSectionDefinition && typeof identifier.m_def === 'string') {
        return this.resolveSectionDef(identifier.m_def)
      }

      const reference = getDefinitionReferenceValue(identifier)
      if (reference && this.resolvedSections[reference]) {
        return this.resolvedSections[reference]
      }

      return this.createResolvedSection(
        identifier,
        reference || identifier.name?.toString() || 'unknown',
        reference || identifier.name?.toString() || 'unknown',
        reference || identifier.name?.toString() || 'unknown',
      )
    }

    // Check that the given identifier is a string.
    assert(
      identifier && typeof identifier === 'string',
      'Invalid section reference.',
    )

    // Check cache
    if (this.resolvedSections[identifier]) {
      return this.resolvedSections[identifier]
    }

    // Actually do the resolving from definitions
    const resolution = this.resolveDef(identifier)

    // This happens frequently. Not all metainfo is retrieved recursively and the API
    // response might miss some sections. We return an empty placeholder. The client must
    // be able to handle this.
    if (!resolution) {
      if (this.parent) return this.parent.resolveSectionDef(identifier)
      return {
        m_def: identifier,
        name: identifier.split('.').pop() || identifier,
      } as unknown as Section
    }

    // Installed packages are already on the parent metainfo. Resolving them
    // again from each graph response rebuilds the same base-section tree.
    const reused = this.reuseParentSection(resolution.key)
    if (reused) {
      this.resolvedSections[identifier] = reused
      this.resolvedSections[resolution.key] = reused
      return reused
    }

    const {def: sectionResponse, key: canonicalKey, requestedKey} = resolution
    return this.createResolvedSection(
      sectionResponse,
      canonicalKey,
      identifier,
      requestedKey,
    )
  }

  /**
   * Return a section the parent metainfo has already resolved for a stable
   * definition id. The first lookup resolves it on the parent so later
   * responses reuse that object instead of filling the definition again.
   */
  private reuseParentSection(key: string): Section | undefined {
    if (!this.parent || !isReusableDefinitionKey(key)) return undefined

    const cached = this.parent.resolvedSections[key]
    if (cached) {
      return isUsableSectionDefinition(cached) ? cached : undefined
    }

    if (!this.parent.resolveDef(key)) return undefined
    return this.parent.resolveSectionDef(key)
  }
}

/**
 * Recursively traverses through the given data object and removes all internal references
 * that where added by the API. If there is not m_def available the internal reference are
 * replaced with an empty object. If there are m_defs and we can figure out the type of
 * the internal reference, they are replaces with empty sections or arrays.
 */
function findSubSectionWithoutDerivedMetadata(
  section: Section | undefined,
  key: string,
  cache: WeakMap<Section, Map<string, SubSection | undefined>>,
): SubSection | undefined {
  if (!section) return undefined

  let sectionCache = cache.get(section)
  if (!sectionCache) {
    sectionCache = new Map()
    cache.set(section, sectionCache)
  } else if (sectionCache.has(key)) {
    return sectionCache.get(key)
  }

  // Reuse the derived lookup only when it has already been materialized. Reading
  // its lazy getter here can expand a large custom-schema hierarchy during refetch.
  const materialized = Object.getOwnPropertyDescriptor(
    section,
    'all_sub_sections',
  )
  if (materialized && 'value' in materialized) {
    const result = (
      materialized.value as Record<string, SubSection> | undefined
    )?.[key]
    sectionCache.set(key, result)
    return result
  }

  const pending = [section]
  const visited = new Set<Section>()
  // An index keeps this breadth-first traversal linear even for large schemas.
  for (let index = 0; index < pending.length; index++) {
    const current = pending[index]
    if (visited.has(current)) continue
    visited.add(current)

    const subSection = current.sub_sections?.find((item) => item.name === key)
    if (subSection) {
      sectionCache.set(key, subSection)
      return subSection
    }
    pending.push(...(current.base_sections || []))
  }
  sectionCache.set(key, undefined)
  return undefined
}

export function removeInternalRefs(
  data: JSONObject,
  visited: WeakSet<object> = new WeakSet(),
  subSectionCache: WeakMap<
    Section,
    Map<string, SubSection | undefined>
  > = new WeakMap(),
) {
  // Graph responses may share objects or contain cycles; process each object once.
  if (visited.has(data)) return
  visited.add(data)

  const isInternalRef = (value: JSONValue) =>
    typeof value === 'string' && value.startsWith('__INTERNAL__:')

  const m_def = data?.m_def as Section | undefined

  for (const key in data) {
    if (key.startsWith('m_')) {
      continue
    }
    const value = data[key]
    let subSection: SubSection | undefined
    let subSectionResolved = false
    // Most values are not internal references, so defer metadata traversal until
    // it is actually needed to construct a replacement section.
    const getSubSection = () => {
      if (!subSectionResolved) {
        subSection = findSubSectionWithoutDerivedMetadata(
          m_def,
          key,
          subSectionCache,
        )
        subSectionResolved = true
      }
      return subSection
    }
    if (isInternalRef(value)) {
      const subSection = getSubSection()
      if (subSection) {
        if (subSection.repeats) {
          data[key] = []
        } else {
          data[key] = {
            m_def: subSection.sub_section,
          } as JSONObject
        }
      } else {
        data[key] = {}
      }
    } else if (Array.isArray(value)) {
      value.forEach((item, index) => {
        if (isInternalRef(item)) {
          const subSection = getSubSection()
          if (subSection) {
            value[index] = {
              m_def: subSection.sub_section,
            } as JSONObject
          } else {
            value[index] = null
          }
        } else if (isObject(item)) {
          removeInternalRefs(item as JSONObject, visited, subSectionCache)
        }
      })
      if (value.every((item) => item === null)) {
        data[key] = []
      }
    } else if (isObject(value)) {
      removeInternalRefs(value as JSONObject, visited, subSectionCache)
    }
  }
}

/**
 * Recursively traverses through the given data object and resolves all m_def references
 * it can find. Can either use metainfo object given as argument, or the global metainfo
 * as a fallback. Uses parent section definitions when a child m_def is unpopulated or 404s.
 */
export function resolveAllMDefs(
  data: JSONObject,
  metainfo?: Metainfo,
  parentSectionDef?: Section,
) {
  if (!metainfo) {
    metainfo = createMetainfoForResponse(data)
  }

  let sectionDef: Section | undefined
  let resolvedMDef: Section | undefined
  const m_def = data?.m_def
  if (typeof m_def === 'string' || isPlainObject(m_def)) {
    resolvedMDef = metainfo.resolveSectionDef(m_def as string | JSONObject) as
      | Section
      | undefined
    if (isUsableSectionDefinition(resolvedMDef)) {
      sectionDef = resolvedMDef
    }
  }

  if (!sectionDef && parentSectionDef) {
    sectionDef = parentSectionDef
  }

  if (sectionDef) {
    data.m_def = sectionDef as unknown as JSONObject
  } else if (resolvedMDef) {
    // Preserve the normal unresolved placeholder when neither the response nor
    // a parent subsection provides a usable definition.
    data.m_def = resolvedMDef as unknown as JSONObject
  }

  for (const key in data) {
    if (key.startsWith('m_')) {
      continue
    }
    const propertyDef =
      sectionDef?.all_sub_sections?.[key] || sectionDef?.all_properties?.[key]
    const childSectionDef = (propertyDef as SubSection | undefined)?.sub_section

    const value = data[key]
    if (Array.isArray(value)) {
      for (const item of value) {
        if (isObject(item)) {
          resolveAllMDefs(
            item as JSONObject,
            metainfo,
            childSectionDef as Section | undefined,
          )
        }
      }
    } else if (typeof value === 'object') {
      resolveAllMDefs(
        value as JSONObject,
        metainfo,
        childSectionDef as Section | undefined,
      )
    }
  }
}

// This is the global metainfo that is fetched once when the application starts. TODO:
// this is at the moment the best way to deal having the metainfo available in the system
// for the ELN editing capabilities. The ELNs need to know the complete metainfo hierarchy
// to e.g. show the buttons for adding new sections, and this becomes quite unwieldy to
// transfer in every API call.
type Window = {
  nomadMetainfo: JSONObject
}

const _globalMetainfoData = (window as unknown as Window)?.nomadMetainfo || {}
const _globalLatestAliases = buildLatestAliases(_globalMetainfoData)
export const globalMetainfo = new Metainfo(
  _globalMetainfoData,
  undefined,
  _globalLatestAliases,
)

/**
 * Registers an additional response-local metainfo scope. These scopes are merged into
 * future `createMetainfoForResponse` calls so custom schema packages already fetched in
 * the session remain available while browsing related archive data.
 */
export function cacheMetainfoScope(cacheKey: string, scope: JSONObject) {
  if (cachedMetainfoScopes.has(cacheKey)) {
    cachedMetainfoScopes.delete(cacheKey)
  }
  cachedMetainfoScopes.set(cacheKey, scope)
  metainfoScopeEpoch += 1

  while (cachedMetainfoScopes.size > maxCachedMetainfoScopes) {
    const oldestCacheKey = cachedMetainfoScopes.keys().next().value as
      | string
      | undefined
    if (!oldestCacheKey) {
      break
    }
    cachedMetainfoScopes.delete(oldestCacheKey)
  }
}

export function hasCachedMetainfoScope(cacheKey: string) {
  return cachedMetainfoScopes.has(cacheKey)
}

export function uncacheMetainfoScope(cacheKey: string) {
  if (!cachedMetainfoScopes.delete(cacheKey)) return
  metainfoScopeEpoch += 1
}

export function getCachedMetainfoScopes() {
  return [...cachedMetainfoScopes.values()]
}

export function clearCachedMetainfoScopes() {
  if (cachedMetainfoScopes.size === 0) return
  cachedMetainfoScopes.clear()
  metainfoScopeEpoch += 1
}

/**
 * Builds a metainfo view for one graph response by layering upload-local schema scopes on
 * top of the response payload and then falling back to the global metainfo snapshot.
 */
export function createMetainfoForResponse(
  data: JSONObject,
  options?: {additionalData?: JSONObject[]; includeCachedScopes?: boolean},
) {
  const additionalData = [
    ...(options?.includeCachedScopes === false
      ? []
      : getCachedMetainfoScopes()),
    ...(options?.additionalData || []),
  ]
  const scopedData =
    additionalData.length > 0 ? mergeMetainfoScopes(data, additionalData) : data
  return new Metainfo(scopedData, globalMetainfo)
}

let activeMetainfoCache:
  | {
      version: number
      scopeEpoch: number
      data: object
      metainfo: Metainfo
    }
  | undefined

/**
 * Identity of the metainfo `getActiveMetainfo` returns. It changes when the
 * global definition cache is reset or a schema scope is added or removed.
 */
export function getActiveMetainfoStamp() {
  return `${globalMetainfo.cacheVersion}:${metainfoScopeEpoch}`
}

export function getActiveMetainfo() {
  const data = globalMetainfo.data
  const version = globalMetainfo.cacheVersion
  if (
    activeMetainfoCache &&
    activeMetainfoCache.version === version &&
    activeMetainfoCache.scopeEpoch === metainfoScopeEpoch &&
    activeMetainfoCache.data === data
  ) {
    return activeMetainfoCache.metainfo
  }

  const metainfo = createMetainfoForResponse(data as JSONObject)
  activeMetainfoCache = {
    version,
    scopeEpoch: metainfoScopeEpoch,
    data,
    metainfo,
  }
  return metainfo
}

export function getEntryArchiveDefinition(
  metainfo: Metainfo = getActiveMetainfo(),
): Section | undefined {
  const identifiers = [
    'nomad.datamodel.datamodel.EntryArchive',
    'nomad.datamodel.EntryArchive',
    'EntryArchive',
  ]

  for (const identifier of identifiers) {
    try {
      const definition = metainfo.resolveSectionDef(identifier)
      if (isUsableSectionDefinition(definition)) {
        return definition
      }
    } catch {
      // Try the next known alias.
    }
  }
  return undefined
}

function addMissingEntryArchiveDefinitions(
  data: JSONObject,
  metainfo: Metainfo,
) {
  const entryArchiveDefinition = getEntryArchiveDefinition(metainfo)
  if (!entryArchiveDefinition) {
    return
  }

  const addToEntries = (entries: unknown) => {
    if (!isObject(entries)) {
      return
    }
    Object.values(entries as JSONObject).forEach((entry) => {
      if (!isObject(entry)) {
        return
      }
      const archive = (entry as JSONObject).archive
      if (!isObject(archive)) {
        return
      }

      const archiveObject = archive as JSONObject
      const currentMDef = archiveObject.m_def
      let hasUsableMDef = isUsableSectionDefinition(currentMDef)
      if (currentMDef && !hasUsableMDef) {
        try {
          hasUsableMDef = isUsableSectionDefinition(
            metainfo.resolveSectionDef(currentMDef as string | JSONObject),
          )
        } catch {
          // Replace an invalid root definition with the canonical fallback.
        }
      }
      if (!hasUsableMDef) {
        archiveObject.m_def = entryArchiveDefinition as unknown as JSONObject
      }
    })
  }

  addToEntries(data.entries)
  if (isObject(data.uploads)) {
    Object.values(data.uploads as JSONObject).forEach((upload) => {
      if (isObject(upload)) {
        addToEntries((upload as JSONObject).entries)
      }
    })
  }
}

export function addFetchedMetainfoToGlobalCache(
  definitionId: string,
  packageDefinition: JSONObject,
  owner?: {entryId?: string; uploadId?: string},
) {
  const globalData = globalMetainfo.data as JSONObject
  const fetchedCache = ((globalData[
    fetchedMetainfoCachePrefix
  ] as JSONObject) ||= {})
  fetchedCache[definitionId] = packageDefinition
  if (owner?.entryId || owner?.uploadId) {
    fetchedMetainfoOwners.set(definitionId, owner)
  }
  resetMetainfoCaches(globalMetainfo)
}

/**
 * Clears metainfo packages fetched lazily via `/metainfo/:definitionId`.
 *
 * This is intentionally broader than upload-scoped schema package invalidation: once an
 * upload is reprocessed we prefer dropping all fetched metainfo over risking aliasing or
 * stale definitions from an older package revision.
 */
export function clearFetchedMetainfoCache() {
  const globalData = globalMetainfo.data as JSONObject
  delete globalData[fetchedMetainfoCachePrefix]
  fetchedMetainfoOwners.clear()
  notFoundMetainfoDefinitions.clear()
  resetMetainfoCaches(globalMetainfo)
}

export type FetchedMetainfoResponse = {
  packageDefinition: JSONObject
  entryId?: string
  uploadId?: string
}

/**
 * True when a `/metainfo/:definitionId` lookup was rejected with HTTP 404, i.e. the backend
 * confirmed that no package contains the definition. Covers `ApiError.statusCode` as well as
 * the `status` / `response.status` shapes of raw axios errors. Deliberately duck-typed:
 * importing `ApiError` from `src/api/ApiProvider` would create an import cycle.
 */
function isNotFoundError(error: unknown): boolean {
  if (!isObject(error)) {
    return false
  }

  const {statusCode, status, response} = error as {
    statusCode?: number
    status?: number
    response?: {status?: number}
  }

  return (statusCode ?? status ?? response?.status) === 404
}

/**
 * Resolves all `m_def` references inside one graph response. Missing definitions are
 * discovered from the payload itself, fetched lazily by definition id when needed, merged
 * into the active metainfo, and only then used to rewrite the response into resolved
 * section objects.
 */
export async function resolveGraphResponseMDefs(
  data: JSONObject,
  fetchMetainfoById?: (
    definitionId: string,
  ) => Promise<JSONObject | FetchedMetainfoResponse | undefined>,
) {
  let metainfo = createMetainfoForResponse(data)
  addMissingEntryArchiveDefinitions(data, metainfo)

  if (fetchMetainfoById) {
    const definitionReferences = collectDefinitionReferences(data)
    const missingDefinitionIds = [...definitionReferences]
      .filter(
        ([definitionId, references]) =>
          !notFoundMetainfoDefinitions.has(definitionId) &&
          [...references].every(
            (reference) =>
              !metainfo.resolveDef(reference) &&
              !globalMetainfo.resolveDef(reference),
          ),
      )
      .map(([definitionId]) => definitionId)
    if (missingDefinitionIds.length > 0) {
      const fetchedDefinitions = await Promise.allSettled(
        missingDefinitionIds.map(async (definitionId) => {
          const response = await fetchMetainfoById(definitionId)
          const packageDefinition =
            response && 'packageDefinition' in response
              ? response.packageDefinition
              : response
          return packageDefinition
            ? {
                definitionId,
                packageDefinition,
                owner:
                  response && 'packageDefinition' in response
                    ? {
                        entryId: (response as FetchedMetainfoResponse).entryId,
                        uploadId: (response as FetchedMetainfoResponse)
                          .uploadId,
                      }
                    : undefined,
              }
            : undefined
        }),
      )
      fetchedDefinitions.forEach((result, index) => {
        if (result.status === 'rejected') {
          // Only a 404 proves the id is not backed by any package. Transient failures
          // (network errors, auth, 5xx) stay unrecorded so they are requested again.
          if (isNotFoundError(result.reason)) {
            notFoundMetainfoDefinitions.add(missingDefinitionIds[index])
          }
          return
        }
        const item = result.value
        if (!item) {
          // The request succeeded but carried no package definition, which is as conclusive
          // as a 404. Remember the miss so the next graph response does not request it
          // again; cleared by clearFetchedMetainfoCache when an upload is reprocessed.
          notFoundMetainfoDefinitions.add(missingDefinitionIds[index])
          return
        }
        addFetchedMetainfoToGlobalCache(
          item.definitionId,
          item.packageDefinition as JSONObject,
          item.owner,
        )
      })
      metainfo = createMetainfoForResponse(data)
    }
  }

  addMissingEntryArchiveDefinitions(data, metainfo)
  resolveAllMDefs(data, metainfo)
}

export function getSectionDefinition(
  identifier: string | Section | JSONObject,
  metainfo: Metainfo = getActiveMetainfo(),
): Section {
  if (typeof identifier === 'object') {
    const candidate = identifier as Section
    // Return immediately if candidate is already a fully-hydrated Section object.
    // Otherwise, if given a raw unhydrated section definition JSON object (e.g. embedded in a graph API response),
    // delegate to metainfo.resolveSectionDef to construct the populated Section object with all_properties and all_sub_sections.
    if (isUsableSectionDefinition(candidate)) {
      return candidate
    }
    return metainfo.resolveSectionDef(identifier as JSONObject)
  }
  return metainfo.resolveSectionDef(identifier)
}

export function getSectionDefinitionId(section: Section) {
  return (
    (section.m_raw?.definition_id as string | undefined) ||
    (section.m_raw?.m_def_id as string | undefined) ||
    undefined
  )
}

/**
 * Whether a resolved section is a fallback for a definition that could not be found,
 * i.e. the data asked for one definition and got another one back.
 *
 * A differing `m_def_requested` alone does not mean a fallback: definitions that are
 * looked up by their definition id (entry local schemas fetched via
 * `/metainfo/:definitionId`) are keyed by their location in the metainfo data, which
 * never matches the `entry_id:<entry id>.<name>@<definition id>` identifier the data
 * uses. Those are exact matches and must not be reported as fallbacks.
 */
export function isFallbackSectionDefinition(section: Section | undefined) {
  const requested = section?.m_def_requested
  if (!requested || !section || requested === section.m_def) {
    return false
  }

  const atIndex = requested.lastIndexOf('@')
  const requestedDefinitionId =
    atIndex !== -1 ? requested.slice(atIndex + 1) : undefined

  return (
    !requestedDefinitionId ||
    requestedDefinitionId !== getSectionDefinitionId(section)
  )
}

/**
 * Returns the external reference to a resolved quantity declaration.
 *
 * The reference is generated while Metainfo resolves the quantity, because
 * only then is the declaring section known (including for inherited quantities).
 * Internal response paths are intentionally not returned here: they are useful
 * for lookup but are not stable client-facing identifiers.
 */
export function getQuantityDefinitionReference(
  property: Quantity | undefined,
): string | undefined {
  if (!property) return undefined

  return property.definition_reference?.replace(/^\/+/, '')
}

const collectedSectionsCache = new WeakMap<
  object,
  {version: number; sections: Section[]}
>()

function collectedSectionsVersion(metainfo: Metainfo) {
  return metainfo.data === globalMetainfo.data
    ? globalMetainfo.cacheVersion
    : metainfo.cacheVersion
}

export function collectSections(metainfo: Metainfo): Section[] {
  const version = collectedSectionsVersion(metainfo)
  const cached = collectedSectionsCache.get(metainfo.data)
  if (cached?.version === version) return cached.sections

  const sections: Section[] = []
  const seen = new Set<string>()

  walkObjects(metainfo.data, (raw, path) => {
    if (!isSectionDefinitionObject(raw)) {
      return
    }

    const key = createDefinitionPath(path)
    if (!key) {
      return
    }

    const section = metainfo.resolveSectionDef(key)
    if (!section?.m_def || seen.has(section.m_def)) {
      return
    }

    seen.add(section.m_def)
    sections.push(section)
  })

  collectedSectionsCache.set(metainfo.data, {version, sections})
  return sections
}

export function isEntrySchemaSection(section: Section) {
  if (section.m_annotations?.schema?.[0]?.enabled === false) {
    return false
  }

  return Boolean(
    section.all_base_sections?.some((baseSection) => {
      return (
        baseSection.name === 'EntryData' ||
        baseSection.m_def?.split('@')[0] === 'nomad.datamodel.data.EntryData'
      )
    }),
  )
}

export function getEntrySchemaSections(
  metainfo: Metainfo = globalMetainfo,
): Section[] {
  return collectSections(metainfo).filter(isEntrySchemaSection)
}

export const ENTRY_DATA_CATEGORY_QUALIFIED_NAME =
  'nomad.datamodel.data.EntryDataCategory'

export const OTHER_ENTRY_SCHEMA_CATEGORY = {
  id: 'Other',
  label: 'Other',
} as const

export const ENTRY_SCHEMA_CATEGORY_ORDER = [
  'BasicElnCategory',
  'ElnExampleCategory',
  'ElnIntegrationCategory',
  'UseCaseElnCategory',
  'WorkflowsElnCategory',
  OTHER_ENTRY_SCHEMA_CATEGORY.id,
] as const

export type EntrySchemaCategory = {
  id: string
  label: string
}

function getCategoryLabel(category: Category): string {
  return (
    category.label ||
    (category.more?.label as string | undefined) ||
    category.name
  )
}

function isEntryDataCategoryChild(category: Category): boolean {
  return category.categories.some((parent) => {
    const qualifiedName = parent.m_def?.split('@')[0]
    return (
      qualifiedName === ENTRY_DATA_CATEGORY_QUALIFIED_NAME ||
      parent.name === 'EntryDataCategory'
    )
  })
}

export function getEntrySchemaCategory(section: Section): EntrySchemaCategory {
  const definitions = [section, ...(section.all_base_sections || [])]
  for (const definition of definitions) {
    const category = definition.categories?.find(isEntryDataCategoryChild)
    if (category) {
      return {id: category.name, label: getCategoryLabel(category)}
    }
  }
  return {
    id: OTHER_ENTRY_SCHEMA_CATEGORY.id,
    label: OTHER_ENTRY_SCHEMA_CATEGORY.label,
  }
}

export function compareEntrySchemaCategoryIds(
  left?: string,
  right?: string,
): number {
  const indexOf = (id?: string) => {
    const resolved = id || OTHER_ENTRY_SCHEMA_CATEGORY.id
    if (resolved === OTHER_ENTRY_SCHEMA_CATEGORY.id) {
      return ENTRY_SCHEMA_CATEGORY_ORDER.length
    }
    const index = ENTRY_SCHEMA_CATEGORY_ORDER.indexOf(
      resolved as (typeof ENTRY_SCHEMA_CATEGORY_ORDER)[number],
    )
    return index === -1 ? ENTRY_SCHEMA_CATEGORY_ORDER.length - 1 : index
  }

  const leftIndex = indexOf(left)
  const rightIndex = indexOf(right)
  if (leftIndex !== rightIndex) {
    return leftIndex - rightIndex
  }
  return (left || OTHER_ENTRY_SCHEMA_CATEGORY.id).localeCompare(
    right || OTHER_ENTRY_SCHEMA_CATEGORY.id,
  )
}

export function getSchemaAnnotation(section: Section) {
  return section.m_annotations?.schema?.[0] as JSONObject | undefined
}

export function getSectionLabel(section: Section) {
  return (
    section.m_annotations?.display?.[0]?.label ||
    section.m_annotations?.eln?.[0]?.label ||
    section.more?.label ||
    section.label ||
    section.name
  )
}

export function getSchemaLabel(section: Section) {
  const schemaAnnotation = getSchemaAnnotation(section)
  return (
    (schemaAnnotation?.label as string | undefined) ||
    section.label ||
    section.name
  )
}

export function getSchemaDescription(section: Section) {
  const schemaAnnotation = getSchemaAnnotation(section)
  return (
    (schemaAnnotation?.description as string | undefined) ||
    (section.m_raw?.description as string | undefined) ||
    ''
  )
}

export function getSchemaTemplate(section: Section) {
  return section.m_annotations?.template?.[0] as JSONObject | undefined
}

/**
 * Returns all sections from the active metainfo that inherit from the given base section,
 * either directly or through an inheritance chain. The base section itself is not included
 * in the result.
 */
export function getInheritingSections(
  identifier: string | Section,
  metainfo: Metainfo = getActiveMetainfo(),
): Section[] {
  const definition = getSectionDefinition(identifier, metainfo)
  if (!definition?.m_def) {
    return []
  }

  const inheritingSections: Section[] = []
  const seen = new Set<string>()

  collectSections(metainfo).forEach((section) => {
    if (section.m_def === definition.m_def) {
      return
    }

    if (
      section?.m_def &&
      !seen.has(section.m_def) &&
      section.all_base_sections?.some(
        (baseSection) => baseSection.m_def === definition.m_def,
      )
    ) {
      seen.add(section.m_def)
      inheritingSections.push(section)
    }
  })

  return inheritingSections
}
