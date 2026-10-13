import {useCallback, useEffect, useMemo, useState} from 'react'

import useRender from '../../hooks/useRender'
import {ArchiveChange} from '../../models/entryEditRequestModels'
import {MSectionRequest} from '../../models/graphRequestModels'
import {
  EntryResponse,
  GraphResponse,
  MDefResponse,
  MSectionResponse,
  UploadResponse as ProjectResponse,
} from '../../models/graphResponseModels'
import useEntry from '../../pages/entry/EntryContext'
import {
  Property,
  Section,
  SubSection,
  createMetainfoForResponse,
  getEntryArchiveDefinition,
  isSectionDefinitionObject,
  isUsableSectionDefinition,
  resolveRef,
  subSectionMDef,
} from '../../utils/metainfo'
import {JSONObject} from '../../utils/types'
import {assert} from '../../utils/utils'

/**
 * Parses the given key and returns the base key and the index if the key is
 * if the key is indexed (e.g. 'key[0]'). Otherwise, returns the key itself and
 * `undefined`.
 */
export function getIndexedKey(key: string): [string, number | undefined] {
  const indexKeyMatch = key.match(/(?<key>\w+)\[(?<index>\d+)\]/)
  if (indexKeyMatch) {
    const arrayKey = indexKeyMatch.groups?.key as string
    const arrayIndex = parseInt(indexKeyMatch.groups?.index as string)
    return [arrayKey, arrayIndex]
  } else {
    return [key, undefined]
  }
}

/**
 * Provides the definition of the property at the given path.
 * Returns a tuple with the containing section definition, and the
 * property definition.
 */
/**
 * Resolves a section definition candidate into a fully-populated Section object
 * (with all_properties and all_sub_sections). Accepts Section objects, m_def objects,
 * or string definition identifiers (e.g. "nomad.datamodel.metainfo.simulation.run.Run").
 */
function resolveSectionDefinitionWith(
  responseMetainfo: ReturnType<typeof createMetainfoForResponse>,
  definition: unknown,
): Section | undefined {
  if (!definition) return undefined
  const candidate = definition as Section | undefined
  if (isUsableSectionDefinition(candidate)) {
    return candidate
  }
  try {
    const target = isSectionDefinitionObject(definition)
      ? (definition as JSONObject)
      : typeof definition === 'string'
        ? definition
        : typeof candidate?.m_def === 'string'
          ? candidate.m_def
          : candidate?.m_raw?.m_def
    if (target) {
      const resolved = responseMetainfo.resolveSectionDef(
        target as string | JSONObject,
      )
      if (isUsableSectionDefinition(resolved)) {
        return resolved
      }
    }
  } catch {
    // The definition may be upload-local and unavailable in the active
    // metainfo cache. The caller will report the normal lookup error.
  }
  return undefined
}

/**
 * Resolves section definitions against an archive (processed or raw): its root
 * definition, and a function that resolves `m_def` values and the `sub_section`
 * of subsection definitions. Create it once when resolving many definitions.
 */
export function createSectionDefinitionResolver(archive: MSectionResponse) {
  const responseMetainfo = createMetainfoForResponse(archive as JSONObject)
  const resolve = (definition: unknown) =>
    resolveSectionDefinitionWith(responseMetainfo, definition)
  return {
    resolve,
    root: resolve(archive.m_def) || getEntryArchiveDefinition(responseMetainfo),
  }
}

/**
 * The definition of the section at the given path: its own `m_def` if it has
 * one, otherwise the definition of the subsection it is an instance of. Works on
 * raw responses too, whose `m_def`s are strings and whose sections that were not
 * walked are reference strings.
 */
export function getSectionDefinition(
  archive: MSectionResponse,
  path: string,
): Section | undefined {
  const responseMetainfo = createMetainfoForResponse(archive as JSONObject)
  if (path === '') {
    return (
      resolveSectionDefinitionWith(responseMetainfo, archive.m_def) ||
      getEntryArchiveDefinition(responseMetainfo)
    )
  }
  const property = getDefinition(archive, path)?.[1] as SubSection | undefined
  let value: unknown = archive
  for (const key of normalizeArchivePath(path)) {
    value = getArchiveChild(value, key)
  }
  return (
    resolveSectionDefinitionWith(
      responseMetainfo,
      isObjectRecord(value) ? value.m_def : undefined,
    ) ?? resolveSectionDefinitionWith(responseMetainfo, property?.sub_section)
  )
}

export function getDefinition(
  archive: MSectionResponse,
  path: string,
): [Section, Property | undefined] | undefined {
  if (path === '') {
    return [archive.m_def as Section, undefined]
  }
  const parts = normalizeArchivePath(path)
  let section = archive
  // Create a response-scoped Metainfo instance from the archive payload itself.
  // When graph API responses include embedded schema definition objects (include_definition: 'both'),
  // responseMetainfo resolves definitions using the embedded response payload without requesting /api/v1/metainfo/<hash>.
  const responseMetainfo = createMetainfoForResponse(archive as JSONObject)
  const resolveSectionDefinition = (definition: unknown) =>
    resolveSectionDefinitionWith(responseMetainfo, definition)
  // Try resolving archive.m_def directly. If archive.m_def is unpopulated (e.g. 404 package hash),
  // fall back to the canonical Python-exported qualified name 'nomad.datamodel.datamodel.EntryArchive'
  // or 'EntryArchive' from active metainfo.
  let sectionDef =
    resolveSectionDefinition(archive.m_def) ||
    getEntryArchiveDefinition(responseMetainfo)
  let propertyDef: Property | undefined

  assert(sectionDef, 'No archive loaded')

  const getChildSectionDefinition = (
    child: MSectionResponse | undefined,
    property: Property | undefined,
  ): Section => {
    const childDefinition = resolveSectionDefinition(child?.m_def)
    // Materialized section instances in graph API responses may carry an unresolved
    // or placeholder m_def (e.g. upload-local package hash that returned 404).
    // In that case, fall back to the containing section's subsection definition
    // (`property.sub_section`) and resolve it through the active metainfo cache.
    if (childDefinition) {
      return childDefinition
    }
    const subsectionDefinition = resolveSectionDefinition(
      (property as SubSection | undefined)?.sub_section,
    )
    assert(
      subsectionDefinition,
      `No definition for child section ${property?.name || property}`,
    )
    return subsectionDefinition
  }

  for (let index = 0; index < parts.length; index++) {
    const part = parts[index]
    const isIndex = isIndexSegment(part)

    if (isIndex) {
      // Without data, the definition of the subsection is used.
      assert(
        section === undefined || Array.isArray(section),
        `Invalid property path ${path}`,
      )
      section = getArchiveChild(section, part) as MSectionResponse
      if (index === parts.length - 1) {
        return [sectionDef, propertyDef]
      }
      sectionDef = getChildSectionDefinition(section, propertyDef)
      continue
    }

    // Subsections are exposed separately by the graph API in
    // `all_sub_sections` and are not guaranteed to be duplicated in
    // `all_properties` (notably for standard archive sections such as `run`).
    propertyDef =
      sectionDef?.all_properties?.[part] || sectionDef?.all_sub_sections?.[part]
    if (!propertyDef && index < parts.length - 1) {
      const childSection = section?.[part] as MSectionResponse | undefined
      assert(
        childSection !== undefined,
        `No definition or archive value for property ${path}: ${sectionDef?.name}`,
      )
      section = childSection
      // Partial graph metainfo may omit inherited subsection declarations.
      // The runtime child still carries its concrete m_def; for repeating
      // subsections, resolve it on the following numeric path segment.
      if (!Array.isArray(childSection)) {
        sectionDef = getChildSectionDefinition(childSection, undefined)
      }
      continue
    }
    assert(
      propertyDef,
      `No definition for property ${path}: ${sectionDef?.name}`,
    )

    if (index === parts.length - 1) {
      return [sectionDef, propertyDef]
    }

    section = section?.[part] as MSectionResponse
    sectionDef = getChildSectionDefinition(section, propertyDef)
  }

  return undefined
}

/**
 * Whether the path segment is an index into a repeating subsection. Indices
 * may be negative to count from the end.
 */
export function isIndexSegment(key: string) {
  return /^-?\d+$/.test(key)
}

/**
 * Returns the non-negative index into the list for an index segment.
 */
export function resolveArchiveIndex(list: unknown[], key: string) {
  const index = parseInt(key)
  return index < 0 ? list.length + index : index
}

/**
 * Returns the child of an archive value for a path segment. Index segments
 * may be negative to count from the end of a repeating subsection.
 */
export function getArchiveChild(value: unknown, key: string): unknown {
  if (Array.isArray(value) && isIndexSegment(key)) {
    return value[resolveArchiveIndex(value, key)]
  }
  return (value as Record<string, unknown> | undefined)?.[key]
}

/**
 * Try to get the definition of the property at the given path.
 * Returns a tuple with the containing section definition, and the
 * property definition.
 */
export function tryGetDefinition(
  archive: MSectionResponse,
  path: string,
): [Section, Property | undefined] | undefined {
  try {
    return getDefinition(archive, path)
  } catch {
    return undefined
  }
}

export type ArchiveChangeConflict = {
  type: 'parent' | 'child' | 'exact'
  change: ArchiveChange
}
export type ArchiveChangeWithOldValue = ArchiveChange & {oldValue?: unknown}

class MultiMap<K, V> {
  map = new Map<K, V[]>()

  add(key: K, value: V) {
    if (!this.map.has(key)) {
      this.map.set(key, [])
    }
    this.map.get(key)?.push(value)
  }

  shift(key: K) {
    this.map.get(key)?.shift()
  }

  length(key: K) {
    return this.map.get(key)?.length ?? 0
  }

  get(key: K) {
    return this.map.get(key) || []
  }

  delete(key: K, value: V) {
    const values = this.map.get(key)
    assert(values, 'Cannot unregister an unregistered element')
    const index = values.indexOf(value)
    values.splice(index, 1)
  }
}

function isObjectRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function isInternalReference(value: unknown): value is string {
  return typeof value === 'string' && value.startsWith('__INTERNAL__:')
}

/**
 * Merges a raw response value into the raw archive (`Archive.sourceArchive`).
 * Richer data is kept: a reference to a section that was not walked, or a
 * missing item of a paged list, never replaces loaded data. Objects are merged
 * in place, so that `m_response` reports stay current.
 */
export function mergeSourceValue(
  existing: unknown,
  incoming: unknown,
): unknown {
  if (incoming === undefined || incoming === null) {
    return existing === undefined ? incoming : existing
  }
  if (isInternalReference(incoming)) {
    return existing === undefined || existing === null ? incoming : existing
  }
  if (Array.isArray(incoming)) {
    if (!Array.isArray(existing)) {
      return incoming
    }
    const length = Math.max(existing.length, incoming.length)
    for (let i = 0; i < length; i++) {
      existing[i] = mergeSourceValue(existing[i], incoming[i])
    }
    return existing
  }
  if (isObjectRecord(incoming)) {
    if (!isObjectRecord(existing)) {
      return incoming
    }
    for (const [key, value] of Object.entries(incoming)) {
      existing[key] = mergeSourceValue(existing[key], value)
    }
    return existing
  }
  return incoming
}

function hasOwnProperty(object: object, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(object, key)
}

// Tracks keys that were directly requested by the caller at this level.
// Keys introduced later via wildcard expansion are intentionally not explicit.
function getExplicitlyRequestedKeys(request: MSectionRequest): Set<string> {
  if (typeof request === 'string' || !request) {
    return new Set()
  }
  return new Set(
    Object.keys(request).filter((key) => !['m_request', 'm_def'].includes(key)),
  )
}

function shouldExpandAllPropertiesRequest(request: MSectionRequest): boolean {
  if ((request as unknown) === '*') {
    return true
  }
  if (typeof request === 'string' || !request) {
    return false
  }
  const requestKeys = Object.keys(request)
  return (
    requestKeys.length <= 2 &&
    requestKeys.every((key) => ['m_request', 'm_def'].includes(key))
  )
}

// Missing keys should only delete local data when they were explicitly requested.
// Otherwise, omission can come from shallow/partial responses and must be preserved.
function shouldDeleteMissingResponseKey(
  response: MSectionResponse,
  key: string,
  keyWasExplicitlyRequested: boolean,
): boolean {
  if (!keyWasExplicitlyRequested) {
    return false
  }
  return !hasOwnProperty(response, key) || response[key] === undefined
}

function getWildcardMergeLength(
  authoritative: boolean,
  archiveLength: number,
  responseLength: number,
): number {
  // Explicit wildcard requests are authoritative, as are lists that the raw
  // response holds completely; other implicit requests are preservative.
  return authoritative
    ? responseLength
    : Math.max(archiveLength, responseLength)
}

/**
 * Whether the server answers a request node with every subsection of the
 * section: a plain walk without patterns. Layout directives and include or
 * exclude patterns leave subsections out that the server has.
 */
function isUnfilteredRequest(request: MSectionRequest): boolean {
  if (typeof request !== 'object' || !request) {
    return true
  }
  const config = request.m_request
  return (
    !config?.include &&
    !config?.exclude &&
    (!config?.directive || config.directive === 'plain')
  )
}

/**
 * Whether the raw response holds the repeating subsection completely: the
 * list was walked (it is not a reference) and it is not a page of the list.
 */
function isCompleteSourceList(
  source: MSectionResponse | undefined,
  key: string,
): boolean {
  if (!isObjectRecord(source) || !Array.isArray(source[key])) {
    return false
  }
  const lists = (
    source.m_response as {subsection_lists?: Record<string, unknown>}
  )?.subsection_lists
  return !lists?.[key]
}

type MergeVisitedPairs = WeakMap<
  object,
  WeakMap<object, Record<string, unknown>>
>

/**
 * Protects already-loaded rich subsection items against shallower follow-up
 * requests by preserving missing keys from the existing item.
 */
export function mergePreservingRicherFields(
  existing: unknown,
  incoming: unknown,
  source?: unknown,
  visitedPairs: MergeVisitedPairs = new WeakMap(),
): unknown {
  if (isInternalReference(source)) {
    return existing
  }

  // If incoming is missing (e.g. from a shallow graph fetch), keep the existing richer data.
  if (incoming === undefined) {
    return existing
  }

  if (Array.isArray(existing) && Array.isArray(incoming)) {
    const merged = []
    const length = Math.max(existing.length, incoming.length)
    for (let i = 0; i < length; i++) {
      merged[i] = mergePreservingRicherFields(
        existing[i],
        incoming[i],
        Array.isArray(source) ? source[i] : undefined,
        visitedPairs,
      )
    }
    return merged
  }

  if (!isObjectRecord(existing) || !isObjectRecord(incoming)) {
    return incoming
  }

  const cachedByIncoming = visitedPairs.get(existing)
  const cachedMerge = cachedByIncoming?.get(incoming)
  if (cachedMerge) {
    return cachedMerge
  }

  const merged: Record<string, unknown> = {...existing}
  if (cachedByIncoming) {
    cachedByIncoming.set(incoming, merged)
  } else {
    visitedPairs.set(existing, new WeakMap([[incoming, merged]]))
  }

  for (const [key, value] of Object.entries(incoming)) {
    const sourceValue = isObjectRecord(source) ? source[key] : undefined
    if (isInternalReference(sourceValue)) {
      continue
    }
    merged[key] = mergePreservingRicherFields(
      merged[key],
      value,
      sourceValue,
      visitedPairs,
    )
  }
  return merged
}

function getStableListItemKey(item: unknown): string | undefined {
  if (!isObjectRecord(item)) {
    return undefined
  }
  const indexKey = item.index
  if (
    typeof indexKey === 'string' ||
    typeof indexKey === 'number' ||
    typeof indexKey === 'boolean'
  ) {
    return `index:${String(indexKey)}`
  }
  const labelKey = item.label
  if (
    typeof labelKey === 'string' ||
    typeof labelKey === 'number' ||
    typeof labelKey === 'boolean'
  ) {
    return `label:${String(labelKey)}`
  }
  return undefined
}

type ArchivePropertyState<T> = {
  value: T | undefined
  loading: boolean
}

type ArchivePropertyDispatch = React.Dispatch<ArchivePropertyState<unknown>>

type ArchiveEntry = Pick<
  EntryResponse,
  'entry_id' | 'upload_id' | 'mainfile_path'
>

const normalizeRefRegEx = new RegExp(
  [
    '^(',
    '(../uploads/(?<projectId>[^/]+)/archive/(?<entryId1>[^/]+))',
    '|',
    '(../upload/archive/(?<entryId2>[^/]+))',
    ')?',
    '#/?(?<path>[^#]+$)',
  ].join(''),
)
const resolveRefRegEx = new RegExp(
  /^\/uploads\/[a-zA-Z0-9_-]+\/entries\/([a-zA-Z0-9_-]+)\/archive\//,
)

/**
 * A class to manage the client-side state of an entry's archive. See
 * `useArchive` for the hook that provides access it.
 */
export class Archive {
  entry: ArchiveEntry
  elements: MultiMap<string, ArchivePropertyDispatch>
  changeListener: (() => void)[]
  updateListener: (() => void)[]
  archive: MSectionResponse
  sourceArchive: MSectionResponse
  changeStack: ArchiveChangeWithOldValue[]
  /**
   * The changes that were saved since the raw archive was loaded. Merging
   * responses into the raw archive never removes sections, so after a save it
   * may hold sections that the server no longer has: it is stale until
   * `dropStaleSource` replaces it.
   */
  savedChanges: ArchiveChangeWithOldValue[]
  private sourceStale: boolean
  /**
   * Counts the saves. A save may change any section on the server, so a
   * response that was requested before it must not be merged afterwards.
   */
  sourceEpoch: number
  redoStack: ArchiveChangeWithOldValue[]
  loading: boolean
  responsesWithReferencedArchives: MultiMap<string, GraphResponse>
  currentUpdateRequests: MSectionRequest | undefined
  updateRequestHashes: Set<string> = new Set()

  constructor(entry?: ArchiveEntry) {
    this.entry = entry || {}
    this.elements = new MultiMap<string, ArchivePropertyDispatch>()
    this.changeListener = []
    this.updateListener = []
    this.archive = {}
    this.sourceArchive = {}
    this.changeStack = []
    this.savedChanges = []
    this.sourceStale = false
    this.sourceEpoch = 0
    this.redoStack = []
    this.responsesWithReferencedArchives = new MultiMap()
    this.loading = false
    this.currentUpdateRequests = undefined
  }

  registerElement(path: string, dispatch: ArchivePropertyDispatch) {
    this.elements.add(path, dispatch)
    return () => {
      this.elements.delete(path, dispatch)
    }
  }

  /**
   * Registers a callback that is called when the archive changes.
   *
   * @param listener The callback that is called on each change.
   * @returns A function to unregister the listener.
   */
  registerChangeListener(listener: () => void) {
    this.changeListener.push(listener)
    return () => {
      this.changeListener = this.changeListener.filter((l) => l !== listener)
    }
  }

  /**
   * Registers a callback that is called when data from the server was merged
   * into the archive (`commitUpdate`, `mergeSource`).
   *
   * @returns A function to unregister the listener.
   */
  registerUpdateListener(listener: () => void) {
    this.updateListener.push(listener)
    return () => {
      this.updateListener = this.updateListener.filter((l) => l !== listener)
    }
  }

  private notifyUpdate() {
    this.updateListener.forEach((listener) => listener())
  }

  /**
   * Clears the changes after they were saved. The server changed, so the raw
   * archive is stale from now on. The saved changes are kept until it is
   * loaded again: the archive tree shows them from the local values meanwhile.
   */
  clearChangeStack() {
    this.savedChanges.push(...this.changeStack)
    this.sourceStale = true
    this.sourceEpoch += 1
    while (this.changeStack.length > 0) {
      this.changeStack.pop()
    }
    this.changeListener.forEach((listener) => listener())
  }

  /**
   * Drops the raw archive if changes were saved since it was loaded. Call
   * before committing a response that loads the archive from its root again,
   * with the structure of the root: the archive tree is built from it. Until
   * then the tree keeps showing what was loaded before the save. The
   * structure of other sections is loaded again when it is needed.
   */
  dropStaleSource() {
    if (!this.sourceStale) return
    this.sourceArchive = {}
    this.savedChanges = []
    this.sourceStale = false
  }

  hasUnDoneChanges() {
    return this.redoStack.length > 0
  }

  hasChanges() {
    return this.changeStack.length > 0
  }

  /**
   * Removes the last change from the change stack and
   * - pushes it to the redo stack
   * - applies the change to the archive
   * - notifies all components that have registered to the particular path
   *   via `useArchiveProperty` (and `registerElement`).
   * - notifies all components that have registered to via `registerChangeListener`.
   */
  undo() {
    const change = this.changeStack.pop()
    assert(change, 'No changes to undo.')
    this.applyAndDispatchValue(change.path, change.oldValue)
    this.redoStack.push(change)
    if (change) {
      this.changeListener.forEach((listener) => listener())
    }
  }

  /**
   * Removes the last change from the redo stack and
   * - pushes it back to the change stack
   * - applies the change (old value) to the archive
   * - notifies all components that have registered to the particular path
   *   via `useArchiveProperty` (and `registerElement`).
   * - notifies all components that have registered to via `registerChangeListener`.
   */
  redo() {
    const change = this.redoStack.pop()
    assert(change, 'No changes to redo.')
    this.applyAndDispatchValue(change.path, change.new_value)
    this.changeStack.push(change)
    if (change) {
      this.changeListener.forEach((listener) => listener())
    }
  }

  /**
   * Perform a change on the archive data and notify all components that have
   * registered to the particular path via `useArchiveProperty` (and
   * `registerElement`).
   *
   * @param path The path to the property.
   * @param value The new value to set.
   * @returns The old value of the property.
   */
  private applyAndDispatchValue(path: string, value: unknown) {
    // apply
    let current = this.archive
    const parts = normalizeArchivePath(path)
    const subSections = parts.slice(0, -1)
    for (const key of subSections) {
      current = current[key] as MSectionResponse
    }
    const quantityOrIndex = parts[parts.length - 1]
    const oldValue = current[quantityOrIndex]
    current[quantityOrIndex] = value

    // additionally remove deleted sub sections at the end of repeated
    // sub sections
    if (
      value === undefined &&
      Array.isArray(current) &&
      current.length === parseInt(quantityOrIndex) + 1
    ) {
      current.pop()
    }

    // additionally dispatch the repeated sub section if a section was
    // added or removed
    if (Array.isArray(current)) {
      for (const dispatch of this.elements.get(subSections.join('/'))) {
        dispatch({value: current, loading: false})
      }
    }
    // dispatch change
    for (const dispatch of this.elements.get(path)) {
      dispatch({value, loading: false})
    }

    return oldValue
  }

  /**
   * Submits a change to the archive. This will update the archive,
   * dispatch the change to all registered elements, and keep track
   * of the change in the change stack.
   *
   * @param path The path to the property that should be changed.
   * @param action The action to perform on the property. Either 'upsert'
   * or 'remove'.
   * @param value The new value of the property.
   * @param index If the property is a repeating sub-section and index must be provided.
   */
  submitElementChange(
    path: string,
    action: 'upsert' | 'remove',
    value: unknown,
    index?: number,
    skipChangeStack?: boolean,
  ) {
    assert(!this.loading)
    const oldValue = this.applyAndDispatchValue(path, value)

    if (skipChangeStack) {
      return
    }

    // Translate the change into an ArchiveChange and keep the change in
    // this.changes and this.changeStack
    let change
    if (index !== undefined) {
      assert(Array.isArray(value), 'Value must be an array for indexed changes')
      assert(Array.isArray(oldValue) || oldValue === undefined)
      change = {
        path: `${path}/${index}`,
        new_value: action === 'remove' ? undefined : {...value[index]},
        oldValue: action === 'remove' ? oldValue?.[index] : undefined,
        action,
      } satisfies ArchiveChangeWithOldValue
    } else {
      change = {
        path,
        new_value: action === 'remove' ? undefined : value,
        oldValue: oldValue,
        action,
      } satisfies ArchiveChangeWithOldValue

      if (this.changeStack.length > 0) {
        const lastChange = this.changeStack[this.changeStack.length - 1]
        if (
          lastChange.path === change.path &&
          lastChange.action === change.action
        ) {
          lastChange.new_value = change.new_value
          this.changeListener.forEach((listener) => listener())
          return
        }
      }
    }

    this.changeStack.push(change)
    this.changeListener.forEach((listener) => listener())
  }

  /**
   * Checks whether the given request has already been performed on the archive.
   */
  hasRequestBeenMade(request: MSectionRequest) {
    const requestString = JSON.stringify(request)
    const requires = this.updateRequestHashes.has(requestString)
    return requires
  }

  /**
   * Marks a request as complete without merging another response. Server layouts
   * are requested symbolically but merged using their resolved request, so both
   * forms must be tracked to avoid fetching the same data again.
   */
  markRequestBeenMade(request: MSectionRequest) {
    this.updateRequestHashes.add(JSON.stringify(request))
  }

  /**
   * Checks whether the current local archive data already satisfies a request.
   * This is a structural "subset-of-request" check and is intentionally less
   * strict than `hasRequestBeenMade`, which requires exact request equality.
   */
  hasDataForRequest(request: MSectionRequest) {
    const hasRequestCoverage = (requestNode: unknown, dataNode: unknown) => {
      if (requestNode === '*') {
        return dataNode !== undefined
      }

      if (!isObjectRecord(requestNode)) {
        return true
      }

      if (!isObjectRecord(dataNode) && !Array.isArray(dataNode)) {
        return false
      }

      const requestedEntries = Object.entries(requestNode).filter(
        ([key]) => !['m_request', 'm_def'].includes(key),
      )
      if (requestedEntries.length === 0) {
        return dataNode !== undefined
      }

      for (const [rawKey, childRequest] of requestedEntries) {
        if (/^\d+$/.test(rawKey)) {
          if (!Array.isArray(dataNode)) {
            return false
          }
          const index = parseInt(rawKey, 10)
          if (!hasRequestCoverage(childRequest, dataNode[index])) {
            return false
          }
          continue
        }

        const [key, index] = getIndexedKey(rawKey)
        if (index !== undefined) {
          const list = (dataNode as MSectionResponse)?.[key]
          if (!Array.isArray(list)) {
            return false
          }
          if (!hasRequestCoverage(childRequest, list[index])) {
            return false
          }
          continue
        }

        if (
          !hasRequestCoverage(
            childRequest,
            (dataNode as MSectionResponse)?.[rawKey],
          )
        ) {
          return false
        }
      }

      return true
    }

    return hasRequestCoverage(request, this.archive)
  }

  /**
   * Returns the value of the property at the given path if it exists in
   * the current archive.
   */
  getValue<T = unknown>(path: string) {
    let current: unknown = this.archive
    if (path === '') {
      return current as T
    }
    const keys = normalizeArchivePath(path)
    for (const key of keys) {
      if (
        current === undefined ||
        current === null ||
        (current as Record<string, unknown>)[key] === undefined
      ) {
        return undefined
      }
      current = (current as Record<string, unknown>)[key]
    }

    // Full-storage quantities are represented as a map from actual quantity
    // names to wrappers. For non-variadic quantities, the actual name matches
    // the property name and can be unwrapped. Variadic maps must remain intact
    // because their keys, units, and attributes belong to individual values.
    if (current !== null && typeof current === 'object') {
      const currentObj = current as Record<string, unknown>
      if ('m_value' in currentObj) {
        current = currentObj.m_value
      } else {
        const propertyName = keys[keys.length - 1]
        const wrapper = currentObj[propertyName]
        if (
          wrapper !== null &&
          typeof wrapper === 'object' &&
          'm_value' in wrapper
        ) {
          current = (wrapper as Record<string, unknown>).m_value
        }
      }
    }

    return current as T | undefined
  }

  /**
   * Returns the raw API response value at the given path, without any
   * internal processing (e.g. definition resolution).
   */
  getSourceValue<T = unknown>(path: string) {
    let current: unknown = this.sourceArchive
    if (path === '') {
      return current as T
    }
    const keys = normalizeArchivePath(path)
    for (const key of keys) {
      if ((current as Record<string, unknown>)?.[key] === undefined) {
        return undefined
      }
      current = (current as Record<string, unknown>)[key]
    }
    return current as T | undefined
  }

  getState<T = unknown>(path: string) {
    if (this.loading) {
      return {loading: true} as ArchivePropertyState<T>
    } else {
      return {
        loading: false,
        value: this.getValue<T>(path),
      } as ArchivePropertyState<T>
    }
  }

  normalizeRef(ref: string) {
    const match = normalizeRefRegEx.exec(ref)
    if (match) {
      assert(match.groups)
      return `/uploads/${
        match.groups.projectId || this.entry.upload_id
      }/entries/${
        match.groups.entryId1 || match.groups.entryId2 || this.entry.entry_id
      }/archive/${match.groups.path}`
    }
    return ref
  }

  /**
   * Resolves a given reference within the archive and other archives
   * that have been loaded (e.g. via directive=resolved) in the context
   * of the current entry.
   */
  resolveRef(ref: string) {
    ref = this.normalizeRef(ref)
    const match = resolveRefRegEx.exec(ref)
    const entryId = match?.[1]
    assert(entryId, `Invalid archive reference ${ref}`)
    let resolved: MSectionResponse | undefined
    this.responsesWithReferencedArchives
      .get(entryId)
      .reverse()
      .find((apiResponse) => {
        resolved = resolveRef(ref, apiResponse)
        return resolved !== undefined
      })
    return resolved
  }

  /**
   * Detects conflicts between changing the given path and the changes in the
   * current change stack. The function returns 'parent' if the path is a
   * prefix to a path in the change stack, 'child' if a path in the change stack
   * is a prefix to the given path, 'none' if there is no conflict, and 'exact'
   * of the path is exactly the same as a path in the change stack.
   * If multiple conflicting changes exist, the function returns the change
   * with the shortest path.
   */
  conflictsWithChangeStack(path: string): ArchiveChangeConflict | undefined {
    // TODO if this ever causes performance issues (On), we need to use some more
    // efficient data structure here, e.g. represent the change stack as a
    // tree (Ologn).
    const conflicts: ArchiveChangeConflict[] = []
    for (const change of this.changeStack) {
      if (change.path === path) {
        conflicts.push({type: 'exact', change})
      }
      if (change.path.startsWith(path)) {
        conflicts.push({type: 'parent', change})
      }
      if (path.startsWith(change.path)) {
        conflicts.push({type: 'child', change})
      }
    }

    if (conflicts.length === 0) {
      return undefined
    }

    return conflicts.sort(
      (a, b) => a.change.path.length - b.change.path.length,
    )[0]
  }

  /**
   * Merges new archive data represented as a request/response pair into the
   * archive. It detects a collection of changes and dispatches them to the
   * registered elements.
   *
   * TODO what happens when the update effects something that we already
   * have local user changes for?
   */
  private updateArchive(
    request: MSectionRequest,
    response: MSectionResponse,
    apiResponse: GraphResponse,
    sourceResponse?: MSectionResponse,
    path?: string,
  ) {
    const changes: [string, unknown][] = []
    const conflicts: ArchiveChangeConflict[] = []

    // collect referenced archives (this might include the current one for
    // intra-entry references)
    Object.keys(apiResponse.uploads || []).forEach((key) => {
      const project = apiResponse.uploads?.[key] as ProjectResponse
      Object.keys(project.entries || []).forEach((key) => {
        const entry = project.entries?.[key] as EntryResponse
        if (entry.archive) {
          this.responsesWithReferencedArchives.add(key, apiResponse)
          // Keep the list of referenced archives short. Technically, it is
          // possible that different archives are referenced in subsequent
          // updates and we need to keep them all, but it is also very unlikely.
          // If we always keep all referenced archives, we might run into memory
          // issues, e.g. when an entry is edited and saved (this incl. update
          // after save) many times.
          // TODO Refine the implementation to merge the referenced archives
          // instead of keeping them all.
          if (this.responsesWithReferencedArchives.length(key) > 5) {
            this.responsesWithReferencedArchives.shift(key)
          }
        }
      })
    })

    const checkForConflicts = (path: string) => {
      const conflict = this.conflictsWithChangeStack(path)
      if (conflict) {
        conflicts.push(conflict)
        return true
      } else {
        return false
      }
    }

    // traverse
    const visit = (
      path: string,
      archive: MSectionResponse,
      originalRequest: MSectionRequest,
      response: MSectionResponse,
      source?: MSectionResponse,
      parentUnfiltered: boolean = true,
    ) => {
      assert(archive && response)
      const m_def = response.m_def as Section
      assert(
        m_def,
        `MSectionResponse for path '${path}' must come with a definition`,
      )

      // TODO Is this good? Do we need to merge something here? What if
      // the definition changes?
      archive.m_def = m_def as MDefResponse

      // For requests that do not specify keys, the semantics is that
      // all properties are requested.
      let request = originalRequest
      const explicitlyRequestedKeys =
        getExplicitlyRequestedKeys(originalRequest)
      // The raw response of a section that was walked without patterns comes
      // with all subsections that the server has, at least as references.
      const unfiltered =
        parentUnfiltered && isUnfilteredRequest(originalRequest)
      const complete =
        unfiltered &&
        isObjectRecord(source) &&
        ((originalRequest as unknown) === '*' ||
          Boolean((originalRequest as MSectionRequest)?.m_request))
      if (shouldExpandAllPropertiesRequest(request)) {
        request = (
          (request as unknown) === '*' ? {} : {...(request as object)}
        ) as MSectionRequest
        // Fallback: if all_properties is missing from metadata (common in partial graph fetches),
        // we derive requested keys dynamically from the actual response data.
        const propertiesToRequest = m_def.all_properties
          ? Object.keys(m_def.all_properties)
          : Object.keys(response || {}).filter(
              (k) => k !== 'm_def' && k !== 'm_annotations',
            )

        propertiesToRequest
          .filter((key) => {
            return !(
              request.m_request?.exclude?.includes('*') ||
              request.m_request?.exclude?.includes(key)
            )
          })
          .forEach((key) => {
            request[key] = '*'
          })
      }

      for (const [requestKey, requestValue] of Object.entries(request)) {
        if (['m_request', 'm_def'].includes(requestKey)) {
          continue
        }

        const [key, index] = getIndexedKey(requestKey)
        // Request keys may contain index notation (e.g. "r[0]"), so explicitness
        // must be checked against the original request key, not the base key.
        const keyWasExplicitlyRequested =
          explicitlyRequestedKeys.has(requestKey)
        const pathForCurrentKey = path ? `${path}/${key}` : key
        const propertyDefinition =
          m_def.all_sub_sections?.[key] || m_def.all_properties?.[key]
        let childIsSubSection =
          propertyDefinition?.m_type === 'sub_section' ||
          propertyDefinition?.m_def === subSectionMDef
        // Historical archives can store a single subsection where the current
        // schema declares repeats. Keep the response's shape and paths instead
        // of treating that legacy object as an array.
        let childIsRepeatingSubSection =
          childIsSubSection &&
          (Array.isArray(response[key]) ||
            (!isObjectRecord(response[key]) &&
              (Boolean((propertyDefinition as SubSection)?.repeats) ||
                Array.isArray(archive[key]))))

        // Indexed responses can leave earlier array slots empty. Check the requested
        // item so a subsection array is not mistaken for plain data and replaced.
        if (!childIsSubSection) {
          const sectionItem = (value: unknown) =>
            Array.isArray(value)
              ? index !== undefined
                ? value[index]
                : value.find(
                    (item) =>
                      item && typeof item === 'object' && 'm_def' in item,
                  )
              : value
          const resEl = sectionItem(response[key])
          const archEl = sectionItem(archive[key])

          const resPropDef = (response.m_def as Section)?.all_properties?.[key]
          const archPropDef = (archive.m_def as Section)?.all_properties?.[key]

          const resMatch =
            typeof resEl === 'object' &&
            resEl !== null &&
            'm_def' in (resEl as object) &&
            resPropDef?.m_type !== 'quantity'

          const archMatch =
            typeof archEl === 'object' &&
            archEl !== null &&
            'm_def' in (archEl as object) &&
            archPropDef?.m_type !== 'quantity'

          if (resMatch || archMatch) {
            childIsSubSection = true
            childIsRepeatingSubSection =
              Array.isArray(response[key]) || Array.isArray(archive[key])
          }
        }
        const indexed = index !== undefined && childIsSubSection

        if (isNaN(Number(key))) {
          // key might be the index within a repeating sub-section
          // TODO I removed the assertion for now. The graph API
          // currently does not seem to include inherited properties in
          // all_properties. This causes issues, e.g. with figure from FigureSection.
          // assert(
          //   propertyDefinition,
          //   `MSectionResponse property ${key} in "${path}" without definition.`,
          // )
        }

        // The API cleanup replaces unresolved internal references with shape
        // placeholders such as {}. The raw response is retained separately,
        // allowing us to distinguish those placeholders from genuine values.
        // An unresolved quantity is incomplete data and must neither create a
        // cache entry nor replace a previously loaded value.
        if (!childIsSubSection && isInternalReference(source?.[key])) {
          continue
        }

        // A subsection that a complete raw response lacks was removed on the
        // server, e.g. by the processing that follows a save.
        const removedOnServer =
          complete &&
          childIsSubSection &&
          !hasOwnProperty(source as MSectionResponse, key) &&
          !hasOwnProperty(response, key)

        if (
          removedOnServer ||
          shouldDeleteMissingResponseKey(
            response,
            key,
            keyWasExplicitlyRequested,
          )
        ) {
          // delete
          if (checkForConflicts(pathForCurrentKey)) {
            continue
          }

          if (!archive[key]) {
            continue
          }

          if (indexed) {
            const list = archive[key] as unknown[]
            if (list[index] === undefined) {
              continue
            }
            list[index] = undefined

            const firstEmptyIndex = list.findLastIndex(Boolean) + 1
            list.splice(firstEmptyIndex, list.length - firstEmptyIndex)
          } else {
            delete archive[key]
          }

          changes.push([pathForCurrentKey, response[key]])
        } else if (archive[key] === undefined) {
          // add
          if (checkForConflicts(pathForCurrentKey)) {
            continue
          }

          if (indexed) {
            const archiveList: MSectionResponse[] = []
            archive[key] = archiveList
            const responseList = response[key] as MSectionResponse[]
            archiveList[index] = responseList[index] || undefined
            changes.push([
              pathForCurrentKey,
              responseList.map((item) => item || undefined),
            ])
          } else {
            archive[key] = response[key]
            changes.push([pathForCurrentKey, response[key]])
          }
        } else {
          // update
          if (!childIsSubSection) {
            if (checkForConflicts(pathForCurrentKey)) {
              continue
            }
            archive[key] = response[key]
            changes.push([pathForCurrentKey, response[key]])
          } else if (childIsRepeatingSubSection) {
            if (indexed) {
              const indexedPathForCurrentKey = `${pathForCurrentKey}/${index}`
              if (checkForConflicts(indexedPathForCurrentKey)) {
                continue
              }

              const archiveList = archive[key] as MSectionResponse[]
              const responseList = response[key] as MSectionResponse[]
              if (archiveList[index]) {
                // update
                if (requestValue === '*') {
                  archiveList[index] = responseList[index] || undefined
                  changes.push([indexedPathForCurrentKey, responseList[index]])
                } // else { nothing to do, the recursion will update the section }
              } else {
                // add
                archiveList[index] = responseList[index] || undefined
                changes.push([indexedPathForCurrentKey, responseList[index]])
              }
            } else {
              if (checkForConflicts(pathForCurrentKey)) {
                continue
              }

              // The semantics is that the sections with the same index are
              // the same. Even if a section is removed from the middle of the
              // list.
              // We remove/add at the end of the list, if the response is shorter/longer.
              // We replace the section, if the request was about the whole sections.
              // We leave it to recursion if the request goes deeper into the sections.
              const archiveList = archive[key] as MSectionResponse[]
              assert(
                Array.isArray(archiveList),
                `Expected array for key "${key}", but got "${archiveList}"`,
              )
              const responseList = response[key] as MSectionResponse[]
              if (!Array.isArray(responseList)) {
                // The response does not tell anything about the list, e.g. a
                // filtered response: the loaded list is kept.
                continue
              }
              // matching either by stable key or array index.
              if (requestValue === '*') {
                const existingByStableKey = new Map<string, unknown>()
                archiveList.forEach((existingItem) => {
                  const stableKey = getStableListItemKey(existingItem)
                  if (stableKey)
                    existingByStableKey.set(stableKey, existingItem)
                })

                // A list that the server shortened, e.g. in the processing
                // that follows a save, is shortened as well.
                const length = getWildcardMergeLength(
                  keyWasExplicitlyRequested ||
                    (complete && isCompleteSourceList(source, key)),
                  archiveList.length,
                  responseList.length,
                )

                const mergedList = []
                const sourceList = Array.isArray(source?.[key])
                  ? (source[key] as MSectionResponse[])
                  : []
                for (let i = 0; i < length; i++) {
                  const incom = responseList[i]
                  const stableKey = incom && getStableListItemKey(incom)
                  const exist =
                    (stableKey && existingByStableKey.get(stableKey)) ||
                    archiveList[i]
                  // Merging preserves richer local fields against shallower incoming entries.
                  const mergedItem = mergePreservingRicherFields(
                    exist || undefined,
                    incom || undefined,
                    sourceList[i],
                  )
                  mergedList.push(mergedItem)
                }
                const hasChanged =
                  mergedList.length !== archiveList.length ||
                  mergedList.some((item, i) => item !== archiveList[i])
                archive[key] = mergedList as MSectionResponse[]
                if (hasChanged) {
                  changes.push([pathForCurrentKey, archive[key]])
                }
              } else if (responseList.length !== archiveList.length) {
                if (responseList.length > archiveList.length) {
                  for (
                    let i = archiveList.length;
                    i < responseList.length;
                    i++
                  ) {
                    archiveList.push(responseList[i] || undefined)
                  }
                }
                if (responseList.length < archiveList.length) {
                  archiveList.splice(
                    responseList.length,
                    archiveList.length - responseList.length,
                  )
                }
                changes.push([pathForCurrentKey, archive[key]])
                // Skip recursion as we've replaced the whole list
                continue
              } // else { nothing to do, the recursion will update the section }
            }
            // A subsection is replaced completely if the old version does not have anything
            // besides the m_def (=it was an internal reference).
          } else if (
            (archive[key] as MSectionResponse)?.m_def &&
            Object.keys(archive?.[key] || {}).length === 1
          ) {
            if (checkForConflicts(pathForCurrentKey)) {
              continue
            }
            archive[key] = response[key]
            changes.push([pathForCurrentKey, response[key]])
          }
        }

        // recurse
        if (typeof response[key] === 'object' && childIsSubSection) {
          // If we already performed a deep wildcard merge at this level, we don't
          // need to recurse to avoid redundant (and noisy) change notifications.
          if (requestValue === '*') {
            continue
          }
          if (indexed) {
            const archiveList = archive[key] as MSectionResponse[]
            const responseList = response[key] as MSectionResponse[]
            visit(
              `${pathForCurrentKey}/${index}`,
              archiveList[index],
              requestValue as MSectionRequest,
              responseList[index],
              Array.isArray(source?.[key])
                ? (source[key] as MSectionResponse[])[index]
                : undefined,
              unfiltered,
            )
          } else if (childIsRepeatingSubSection) {
            const archiveList = archive[key] as MSectionResponse[]
            const responseList = response[key] as MSectionResponse[]
            for (let index = 0; index < responseList.length; index++) {
              const archiveListItem = archiveList[index] || undefined
              archiveList[index] = archiveListItem
              const indexedPathForCurrentKey = `${pathForCurrentKey}/${index}`
              if (archiveListItem === undefined) {
                // patching a hole in the list
                if (checkForConflicts(indexedPathForCurrentKey)) {
                  continue
                }
                archiveList[index] = responseList[index] || undefined
                changes.push([
                  pathForCurrentKey,
                  responseList.map((item) => item || undefined),
                ])
              }
              visit(
                indexedPathForCurrentKey,
                archiveList[index],
                requestValue as MSectionRequest,
                responseList[index],
                Array.isArray(source?.[key])
                  ? (source[key] as MSectionResponse[])[index]
                  : undefined,
                unfiltered,
              )
            }
          } else {
            visit(
              pathForCurrentKey,
              archive[key] as MSectionResponse,
              requestValue as MSectionRequest,
              response[key] as MSectionResponse,
              isObjectRecord(source?.[key])
                ? (source[key] as MSectionResponse)
                : undefined,
              unfiltered,
            )
          }
        }
      }
    }

    if (path) {
      const section = this.getValue(path) as MSectionResponse
      assert(section && section?.m_def, `No section for path ${path}`)
      visit(path, section, request, response, sourceResponse)
    } else {
      visit('', this.archive, request, response, sourceResponse)
    }

    if (!this.loading) {
      for (const [path, value] of changes) {
        for (const dispatch of this.elements.get(path)) {
          dispatch?.({
            value,
            loading: false,
          })
        }
      }
    }

    return {
      changes,
      conflicts,
    }
  }

  startUpdate(request: MSectionRequest, setLoading: boolean = false) {
    assert(
      this.currentUpdateRequests === undefined,
      'Update already in progress',
    )
    this.currentUpdateRequests = request
    if (setLoading) {
      this.setLoading(true)
    }
  }

  private mergeIntoSource(target: MSectionResponse, source: MSectionResponse) {
    mergeSourceValue(target, source)
  }

  /**
   * Merges a raw response into the raw archive only, e.g. the structure of a
   * section loaded for the archive tree. The processed archive is not changed:
   * paged lists and sections without their quantities must not be merged into it.
   */
  mergeSource(sourceResponse: MSectionResponse) {
    this.mergeIntoSource(this.sourceArchive, sourceResponse)
    this.notifyUpdate()
  }

  commitUpdate(
    response: MSectionResponse,
    apiResponse: GraphResponse,
    sourceResponse?: MSectionResponse,
    additionalCompletedRequests: MSectionRequest[] = [],
  ): {changes: [string, unknown][]; conflicts: ArchiveChangeConflict[]} {
    assert(this.currentUpdateRequests, 'No update in progress')
    if (sourceResponse) {
      this.mergeIntoSource(this.sourceArchive, sourceResponse)
    }
    let result
    try {
      result = this.updateArchive(
        this.currentUpdateRequests,
        response,
        apiResponse,
        sourceResponse,
      )
    } catch (error) {
      // the raw archive changed nevertheless
      if (sourceResponse) {
        this.notifyUpdate()
      }
      throw error
    }
    this.markRequestBeenMade(this.currentUpdateRequests)
    for (const request of additionalCompletedRequests) {
      this.markRequestBeenMade(request)
    }
    this.currentUpdateRequests = undefined
    this.setLoading(false)
    this.notifyUpdate()
    return result
  }

  abortUpdate() {
    this.currentUpdateRequests = undefined
    this.setLoading(false)
  }

  private setLoading(loading: boolean) {
    if (this.loading === loading) {
      return
    }

    this.loading = loading

    if (!this.loading) {
      for (const [path, elements] of this.elements.map.entries()) {
        for (const dispatch of elements) {
          dispatch?.({
            value: this.getValue(path),
            loading: false,
          })
        }
      }
    }
  }

  /**
   * Provides the definition of the property at the given path.
   * Returns a tuple with the containing section definition, and the
   * property definition.
   */
  getDefinition(path: string): [Section, Property | undefined] | undefined {
    return getDefinition(this.archive, path)
  }
}

// We attach the allArchives map to the window object. This is a workaround for
// the fact that we cannot use a global variable in a module safely without breaking
// hot module reload (HMR) in the dev server.
const globals = window as unknown as {allArchives: Map<string, Archive>}
if (globals.allArchives === undefined) {
  globals.allArchives = new Map<string, Archive>()
}
export const allArchives = globals.allArchives as Map<string, Archive>

/**
 * Runs a request for data of the archive and returns its response. A save may
 * change any section on the server: if changes were saved while the request
 * was running, its response may show the archive before the save and must not
 * be used. The request is then run again.
 */
export async function requestArchiveData<T>(
  archive: Archive,
  request: () => Promise<T>,
): Promise<T> {
  for (;;) {
    const epoch = archive.sourceEpoch
    const response = await request()
    if (archive.sourceEpoch === epoch) {
      return response
    }
  }
}

export function getArchive(entry_id: string, entry?: ArchiveEntry) {
  if (!allArchives.has(entry_id)) {
    const archive = new Archive(entry)
    allArchives.set(entry_id, archive)
    allArchivesChangeListeners.forEach((listener) => listener())
  }
  const archive = allArchives.get(entry_id) as Archive
  archive.entry = {...archive.entry, ...entry}
  return archive
}

const allArchivesChangeListeners = new Set<() => void>()

/**
 * Registers a callback that is called when a new archive is created.
 *
 * @param listener The callback that is called when a new archive is created.
 * @returns A function to unregister the listener.
 */
function registerArchivesChangeListener(listener: () => void) {
  allArchivesChangeListeners.add(listener)
  return () => {
    allArchivesChangeListeners.delete(listener)
  }
}

/**
 * A hook that returns the _archive_ for the current entry. Here _archive_
 * is an `Archive` instance. A local copy of the archive and manager
 * the client-side state of the archive. This includes the archive data
 * updated from the latest API requests and user changes, the stack of
 * unsaved changes, and a registry for components listening to properties
 * of the archive via `useArchiveProperty`.
 *
 * The archive is constant for the current entry and this hook will not
 * re-render on archive changes. Use `useArchiveChanges` or `useArchiveProperty`
 * or `useChangedArchives` to react to changes.
 */
export default function useArchive() {
  const {index} = useEntry()
  const entry_id = index.entry_id as string
  const upload_id = index.upload_id as string
  const mainfile_path = index.mainfile as string

  return getArchive(entry_id, {entry_id, upload_id, mainfile_path})
}

/**
 * A hook that returns a list of all archives that have been loaded and
 * re-renders when a new archive is loaded.
 */
function useArchives() {
  const [archives, setArchives] = useState<Archive[]>(
    Array.from(allArchives.values()),
  )

  useEffect(() => {
    return registerArchivesChangeListener(() => {
      setArchives(Array.from(allArchives.values()))
    })
  }, [])

  return archives
}

/**
 * A hook that returns a list of archives that have unsaved changes.
 * The hook causes a re-render, if there are new changes.
 */
export function useChangedArchives() {
  const archives = useArchives()

  const [changedArchives, setChangedArchives] = useState<Archive[]>(
    archives.filter((archive) => archive.hasChanges()),
  )

  useEffect(() => {
    const handleChange = () => {
      setChangedArchives(archives.filter((archive) => archive.hasChanges()))
    }

    const listeners = Array.from(allArchives.values()).map((archive) =>
      archive.registerChangeListener(handleChange),
    )

    handleChange()

    return () => {
      listeners.forEach((unregister) => unregister())
    }
  }, [archives])

  return changedArchives
}

export type ArchiveChanges = {
  changeStack: ArchiveChangeWithOldValue[]
  redoStack: ArchiveChangeWithOldValue[]
  clearChangeStack: () => void
  undo: () => void
  redo: () => void
}

/**
 * A hook that returns the lasted change stack of the current entry's archive.
 * The hook causes a re-render, if there are new changes.
 */
export function useArchiveChanges() {
  'use no memo'

  const archive = useArchive()
  const [changeStack, setChangeStack] = useState<ArchiveChangeWithOldValue[]>([
    ...archive.changeStack,
  ])
  const [redoStack, setRedoStack] = useState<ArchiveChangeWithOldValue[]>([
    ...archive.redoStack,
  ])

  const handleChange = useCallback(() => {
    setChangeStack([...archive.changeStack])
    setRedoStack([...archive.redoStack])
  }, [archive])

  useMemo(() => {
    return archive.registerChangeListener(handleChange)
  }, [archive, handleChange])

  const clearChangeStack = useCallback(() => {
    archive.clearChangeStack()
  }, [archive])

  const undo = useCallback(() => {
    archive.undo()
  }, [archive])

  const redo = useCallback(() => {
    archive.redo()
  }, [archive])

  return {
    changeStack,
    redoStack,
    clearChangeStack,
    undo,
    redo,
  } satisfies ArchiveChanges
}

export type ArchiveProperty<Type, DefinitionType extends Property> = {
  /**
   * Archive path that identifies the property within an archive.
   */
  path: string

  /**
   * The current value of the property.
   */
  value?: Type

  /**
   * The raw API response value at this path, without any internal
   * processing (e.g. definition resolution).
   */
  source?: Type

  /**
   * Will submit a value change to the archive. This will cause a re-render.
   */
  change: (
    action: 'upsert' | 'remove',
    value: Type,
    index?: number,
    skipChangeStack?: boolean,
  ) => void

  /**
   * True if the value is still loading or there is a running request
   * that might update the value.
   */
  loading: boolean

  /**
   * Gets the definition of the property. The definition will
   * only be available, if the property has a value. The function
   * will throw, if the definition is not available.
   */
  getDefinition: () => DefinitionType | undefined

  /**
   * Resolves a given reference within the archive and other archives
   * that have been loaded (e.g. via directive=resolved) in the context
   * of the current entry.
   */
  resolveRef: (ref: string) => MSectionResponse | undefined
}

/**
 * Normalizes the use of repeated sub section syntax in paths. The
 * normalized syntax uses index segments (e.g. `section/0`) instead
 * of having the index in the sub section segment (e.g. `section[0]`).
 *
 * @param path The path to normalize.
 * @returns The normalized path.
 */
export function normalizeArchivePath(path: string) {
  const result: string[] = []
  path.split('/').forEach((segment) => {
    const match = segment.match(/([^[]+)\[(\d+)\]$/)
    if (match) {
      result.push(match[1], match[2])
      return
    }

    const legacyMatch = segment.match(/^(.+):(-?\d+)$/)
    if (legacyMatch) {
      result.push(legacyMatch[1], legacyMatch[2])
    } else {
      result.push(segment)
    }
  })
  return result
}

/**
 * A hook that interacts with the archive of the current entry. It allows
 * to get, set, and react to changes of individual properties in the archive.
 *
 * An property can be a quantity, a sub-section, or a
 * repeating sub-section. Properties are identified with a path from archive
 * root to the property. The paths use `/` as separator and align with the syntax
 * of the graph API or archive references.
 *
 * What it means that an property changes depends on the
 * kind of property. A quantity value changes if the value changes, a (repeating)
 * sub-section changes if a/the section is added, removed, or replaced.
 *
 * The components using `useArchiveProperty` will be re-rendered
 * if the property changes. Changes can be triggered by using the returned
 * setter, another client of `useArchiveProperty` using the setter on the same element,
 * a route change causing an archive update, another component causing an archive
 * update via `useArchive`.
 */
export function useArchiveProperty<T = unknown, D extends Property = Property>(
  path: string,
): ArchiveProperty<T, D> {
  const normalizedPath = normalizeArchivePath(path).join('/')
  const archive = useArchive()

  const propertyState = archive.getState(
    normalizedPath,
  ) as ArchivePropertyState<T>
  const render = useRender()

  useEffect(() => {
    return archive.registerElement(normalizedPath, render)
  }, [normalizedPath, render, archive])

  const change = useCallback(
    (
      action: 'upsert' | 'remove',
      value: T,
      index?: number,
      skipChangeStack?: boolean,
    ) => {
      archive.submitElementChange(
        normalizedPath,
        action,
        value,
        index,
        skipChangeStack,
      )
    },
    [normalizedPath, archive],
  )

  const resolveRef = useCallback(
    (ref: string) => archive.resolveRef(ref),
    [archive],
  )

  const getDefinition = useCallback(() => {
    return archive.getDefinition(normalizedPath)?.[1] as D | undefined
  }, [normalizedPath, archive])

  return {
    ...propertyState,
    source: archive.getSourceValue<T>(normalizedPath),
    change,
    path: normalizedPath,
    getDefinition,
    resolveRef,
  }
}
