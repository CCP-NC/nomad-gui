import {isPlainObject} from 'lodash-es'

import type {PaginationType} from '../components/page/CustomPagination'
import type {FileTreeItem} from '../components/page/FilesTreeContext'
import {
  Metainfo,
  Quantity,
  Section,
  SubSection,
  collectSections,
  globalMetainfo,
  isEntrySchemaSection,
} from './metainfo'
import {
  type SchemaDefinition,
  isQuantityDef,
  isSectionDef,
  isSubSectionDef,
} from './schemaDefinition'
import type {JSONObject} from './types'

export const SCHEMAS_BASE_PATH = '/schemas'

const METAINFO_PACKAGE_RE =
  /^(?:metainfo|archive\/definitions|__fetched_metainfo__\/[^/]+)\/(.+)\/section_definitions\/([^/]+)$/

export type SchemaSearchKind = 'SECTION' | 'QUANTITY'

export type SchemaSearchOption = {
  /** Stable option id used by Autocomplete. */
  key: string
  /** Splat path under /schemas (no leading slash). */
  path: string
  kind: SchemaSearchKind
  name: string
  /** Package / parent path shown as secondary text. */
  secondary: string
  /** Quantity type label, e.g. `str []`. */
  typeLabel?: string
  group: SchemaSearchKind
}

export type ResolvedSchemaPath = {
  definition: SchemaDefinition
  path: string
}

function stripVersion(identifier: string): string {
  const atIndex = identifier.lastIndexOf('@')
  if (atIndex === -1) return identifier
  return identifier.slice(0, atIndex)
}

/**
 * Package name as it appears in the metainfo key
 * (`metainfo/<package>/section_definitions/...`).
 */
export function getPackageNameFromSection(
  section: Section,
): string | undefined {
  const candidates = [
    section.m_def,
    section.external_definition_reference,
    section.m_def_requested,
  ].filter((value): value is string => Boolean(value))

  for (const candidate of candidates) {
    const normalized = stripVersion(candidate.replace(/^[#/]+/, ''))
    const match = normalized.match(METAINFO_PACKAGE_RE)
    if (match) {
      return match[1]
    }
  }

  // Qualified name like `runschema.calculation.Calculation`
  for (const candidate of candidates) {
    const normalized = stripVersion(candidate.replace(/^[#/]+/, ''))
    if (normalized.includes('.') && !normalized.includes('/')) {
      const parts = normalized.split('.')
      if (parts.length >= 2) {
        return parts.slice(0, -1).join('.')
      }
    }
  }

  return undefined
}

export function getPackagePrefix(packageName: string): string {
  return packageName.split('.')[0] || packageName
}

type SectionPackageEntry = {
  section: Section
  packageName: string
  /** Owning plugin, or the package prefix for packages without one. */
  pluginName: string
}

function matchesSource(entry: SectionPackageEntry, source?: string): boolean {
  if (!source || source === 'all') return true
  const {packageName, pluginName} = entry
  return (
    pluginName === source ||
    packageName === source ||
    packageName.startsWith(`${source}.`)
  )
}

type SchemaBrowserCache = {
  metainfoVersion: number
  packagePlugins: Map<string, string> | undefined
  packagedSections: Map<string, SectionPackageEntry[]>
  rootItems: Map<string, FileTreeItem[]>
  treeChildren: Map<string, FileTreeItem[]>
}

const schemaBrowserCaches = new WeakMap<Metainfo, SchemaBrowserCache>()

function getSchemaBrowserCache(metainfo: Metainfo): SchemaBrowserCache {
  let cache = schemaBrowserCaches.get(metainfo)
  if (!cache || cache.metainfoVersion !== metainfo.cacheVersion) {
    cache = {
      metainfoVersion: metainfo.cacheVersion,
      packagePlugins: undefined,
      packagedSections: new Map(),
      rootItems: new Map(),
      treeChildren: new Map(),
    }
    schemaBrowserCaches.set(metainfo, cache)
  }
  return cache
}

/** Root id for a schema path, or undefined for the schema overview route. */
export function getSchemaPathRoot(
  path: string | undefined,
): string | undefined {
  return path ? decodeSegments(path)[0] : undefined
}

/** Add `idsToExpand` to `expandedIds`, or return it unchanged if already covered. */
export function mergeExpandedIds(
  expandedIds: string[],
  idsToExpand: string[],
): string[] {
  if (idsToExpand.length === 0) return expandedIds

  const next = new Set(expandedIds)
  let changed = false

  idsToExpand.forEach((id) => {
    if (!next.has(id)) {
      next.add(id)
      changed = true
    }
  })

  return changed ? [...next] : expandedIds
}

/**
 * Synchronize tree expansion with the selected schema path without
 * discarding any manually (or previously) expanded branches — navigating
 * only ever opens nodes, never closes ones the user already had open.
 */
export function syncExpandedIdsForPath(
  expandedIds: string[],
  path: string | undefined,
  metainfo: Metainfo = globalMetainfo,
  source?: string,
): string[] {
  return mergeExpandedIds(
    expandedIds,
    getExpandedIdsForPath(path, metainfo, source),
  )
}

/**
 * Package name → owning plugin, read from the `plugin_package` the backend
 * attaches to every package definition that comes from a plugin.
 */
function getPackagePlugins(metainfo: Metainfo): Map<string, string> {
  const cache = getSchemaBrowserCache(metainfo)
  if (cache.packagePlugins) return cache.packagePlugins

  const packagePlugins = new Map<string, string>()
  for (const value of Object.values(metainfo.data as JSONObject)) {
    if (!isPlainObject(value)) continue
    const {name, plugin_package} = value as JSONObject
    if (typeof name === 'string' && typeof plugin_package === 'string') {
      packagePlugins.set(name, plugin_package)
    }
  }
  cache.packagePlugins = packagePlugins
  return packagePlugins
}

/**
 * Plugin that owns a package. Packages without plugin information (the
 * built-in `nomad.*` packages, or custom schemas) are grouped by their
 * package prefix instead, so all `nomad.*` packages share a `nomad` root.
 */
export function getPluginForPackage(
  packageName: string,
  metainfo: Metainfo = globalMetainfo,
): string {
  return (
    getPackagePlugins(metainfo).get(packageName) ??
    getPackagePrefix(packageName)
  )
}

function sourceCacheKey(source?: string): string {
  return source || 'all'
}

function collectPackagedSections(
  metainfo: Metainfo = globalMetainfo,
  source?: string,
): SectionPackageEntry[] {
  const cache = getSchemaBrowserCache(metainfo)
  const cacheKey = sourceCacheKey(source)
  const cached = cache.packagedSections.get(cacheKey)
  if (cached) return cached

  const entries: SectionPackageEntry[] = []
  for (const section of collectSections(metainfo)) {
    const packageName = getPackageNameFromSection(section)
    if (!packageName) continue
    const entry = {
      section,
      packageName,
      pluginName: getPluginForPackage(packageName, metainfo),
    }
    if (!matchesSource(entry, source)) continue
    entries.push(entry)
  }
  cache.packagedSections.set(cacheKey, entries)
  return entries
}

/** Distinct plugin names (tree roots) for the source filter. */
export function getPluginNames(metainfo: Metainfo = globalMetainfo): string[] {
  const plugins = new Set<string>()
  for (const {pluginName} of collectPackagedSections(metainfo)) {
    plugins.add(pluginName)
  }
  return [...plugins].sort((a, b) => a.localeCompare(b))
}

/**
 * Whether a tree root is an installed plugin, as opposed to a group of
 * packages without plugin information (e.g. the built-in `nomad.*` packages).
 */
export function isPluginRoot(
  pluginName: string,
  metainfo: Metainfo = globalMetainfo,
): boolean {
  for (const owner of getPackagePlugins(metainfo).values()) {
    if (owner === pluginName) return true
  }
  return false
}

export type PluginSchemaSummary = {
  packageCount: number
  sectionCount: number
  quantityCount: number
}

export function getPluginSchemaSummary(
  pluginName: string,
  metainfo: Metainfo = globalMetainfo,
): PluginSchemaSummary {
  const entries = collectPackagedSections(metainfo).filter(
    (entry) => entry.pluginName === pluginName,
  )

  const packageNames = new Set<string>()
  let quantityCount = 0

  for (const {section, packageName} of entries) {
    packageNames.add(packageName)
    quantityCount += section.quantities?.length || 0
  }

  return {
    packageCount: packageNames.size,
    sectionCount: entries.length,
    quantityCount,
  }
}

/** Distinct package names, optionally filtered by source. */
export function getPackageNames(
  metainfo: Metainfo = globalMetainfo,
  source?: string,
): string[] {
  const names = new Set<string>()
  for (const {packageName} of collectPackagedSections(metainfo, source)) {
    names.add(packageName)
  }
  return [...names].sort((a, b) => a.localeCompare(b))
}

export type SchemaGroup =
  | {kind: 'plugin'; pluginName: string}
  | {kind: 'package'; pluginName: string; packageName: string}

/**
 * Plugin (`{plugin}`) or package (`{plugin}/{package}`) tree node a path
 * points at; these group definitions and have none of their own to resolve.
 */
export function resolveSchemaGroup(
  path: string | undefined,
  metainfo: Metainfo = globalMetainfo,
): SchemaGroup | null {
  if (!path) return null
  const segments = decodeSegments(path)
  if (segments.length === 0 || segments.length > 2) return null
  const [pluginName, packageName] = segments
  const entries = collectPackagedSections(metainfo)
  if (packageName === undefined) {
    return entries.some((entry) => entry.pluginName === pluginName)
      ? {kind: 'plugin', pluginName}
      : null
  }
  return entries.some(
    (entry) =>
      entry.pluginName === pluginName && entry.packageName === packageName,
  )
    ? {kind: 'package', pluginName, packageName}
    : null
}

function formatQuantityTypeLabel(quantity: Quantity): string | undefined {
  const {type, shape} = quantity
  if (!type) return undefined
  let base: string | undefined
  if (type.type_kind === 'python' || type.type_kind === 'numpy') {
    base = String(type.type_data)
  } else if (type.type_kind === 'enum') {
    base = 'MEnum'
  } else {
    base = type.type_kind
  }
  if (!base) return undefined
  const shapeSuffix =
    shape && shape.length > 0 ? ` [${shape.join(', ')}]` : ' []'
  return `${base}${shapeSuffix}`
}

/** Browser path: `{plugin}/{package}/{Section}`, e.g. `runschema/runschema.method/Method`. */
function sectionPath(entry: SectionPackageEntry): string {
  return encodeSegments([
    entry.pluginName,
    entry.packageName,
    entry.section.name,
  ])
}

function encodeSegments(parts: string[]): string {
  return parts.map(encodeURIComponent).join('/')
}

function decodeSegments(splat: string): string[] {
  return splat.split('/').filter(Boolean).map(decodeURIComponent)
}

export function buildSearchIndex(
  metainfo: Metainfo = globalMetainfo,
  source?: string,
): SchemaSearchOption[] {
  const options: SchemaSearchOption[] = []
  const seen = new Set<string>()

  for (const entry of collectPackagedSections(metainfo, source)) {
    const {section, packageName} = entry
    const path = sectionPath(entry)
    const sectionKey = `section:${path}:${packageName}`
    if (!seen.has(`section:${path}`)) {
      seen.add(`section:${path}`)
      options.push({
        key: sectionKey,
        path,
        kind: 'SECTION',
        name: section.name,
        secondary: packageName,
        group: 'SECTION',
      })
    }

    const quantities = section.quantities || []
    for (const quantity of quantities) {
      const quantityPath = `${path}/q/${quantity.name}`
      const quantityKey = `quantity:${quantityPath}`
      if (seen.has(quantityKey)) continue
      seen.add(quantityKey)
      options.push({
        key: quantityKey,
        path: quantityPath,
        kind: 'QUANTITY',
        name: quantity.name,
        secondary: `${packageName} · ${section.name}`,
        typeLabel: formatQuantityTypeLabel(quantity),
        group: 'QUANTITY',
      })
    }
  }

  return options.sort((a, b) => {
    if (a.group !== b.group) {
      return a.group === 'SECTION' ? -1 : 1
    }
    return (
      a.name.localeCompare(b.name) || a.secondary.localeCompare(b.secondary)
    )
  })
}

function schemaHref(path: string, source?: string): string {
  const base = `${SCHEMAS_BASE_PATH}/${path}`
  if (!source || source === 'all') return base
  return `${base}?source=${encodeURIComponent(source)}`
}

function pluginTreeItem(
  pluginName: string,
  source: string | undefined,
  hasChildren: boolean,
): FileTreeItem {
  const path = encodeSegments([pluginName])
  return {
    id: path,
    label: pluginName,
    m_is: 'Directory',
    href: schemaHref(path, source),
    emphasized: true,
    ...(hasChildren ? {} : {isEmpty: true}),
  }
}

/**
 * Short tree labels for sibling package names: the fewest trailing dotted
 * segments that still tell each name apart from the others, e.g.
 * `pynxtools.nomad.schema_packages.dataconverter` becomes `dataconverter`.
 */
export function getShortPackageLabels(
  packageNames: string[],
): Map<string, string> {
  const segmentsByName = new Map(
    packageNames.map((name) => [name, name.split('.')]),
  )
  const suffix = (segments: string[], length: number) =>
    segments.slice(-length).join('.')

  const labels = new Map<string, string>()
  segmentsByName.forEach((segments, name) => {
    let length = 1
    while (
      length < segments.length &&
      [...segmentsByName].some(
        ([otherName, otherSegments]) =>
          otherName !== name &&
          suffix(otherSegments, length) === suffix(segments, length),
      )
    ) {
      length += 1
    }
    labels.set(name, suffix(segments, length))
  })
  return labels
}

function packageTreeItem(
  pluginName: string,
  packageName: string,
  label: string,
  source?: string,
): FileTreeItem {
  const path = encodeSegments([pluginName, packageName])
  return {
    id: path,
    label,
    chip: 'package',
    chipTooltip: packageName,
    m_is: 'Directory',
    href: schemaHref(path, source),
  }
}

function sectionTreeItem(
  entry: SectionPackageEntry,
  source?: string,
): FileTreeItem {
  const {section} = entry
  const path = sectionPath(entry)
  const hasChildren = (section.sub_sections?.length || 0) > 0
  return {
    id: path,
    label: section.name,
    m_is: 'Directory',
    href: schemaHref(path, source),
    ...(hasChildren ? {} : {isEmpty: true}),
    ...(isEntrySchemaSection(section) ? {instantiable: true} : {}),
  }
}

function subSectionTreeItem(
  parentPath: string,
  subSection: SubSection,
  source?: string,
): FileTreeItem {
  const path = `${parentPath}/${subSection.name}`
  const sectionDef =
    typeof subSection.sub_section === 'object'
      ? (subSection.sub_section as Section)
      : null
  const hasChildren = (sectionDef?.sub_sections?.length || 0) > 0
  return {
    id: path,
    label: subSection.name,
    m_is: 'Directory',
    href: schemaHref(path, source),
    ...(subSection.repeats ? {chip: 'repeats'} : {}),
    ...(hasChildren ? {} : {isEmpty: true}),
  }
}

/**
 * Root tree: plugins (plus a `nomad`-like root per group of packages without
 * a plugin), filtered by source.
 */
export function buildRootTreeItems(
  metainfo: Metainfo = globalMetainfo,
  source?: string,
): FileTreeItem[] {
  const cache = getSchemaBrowserCache(metainfo)
  const cacheKey = sourceCacheKey(source)
  const cached = cache.rootItems.get(cacheKey)
  if (cached) return cached

  const sourcedPlugins = new Set(
    collectPackagedSections(metainfo, source).map((entry) => entry.pluginName),
  )
  const items = getPluginNames(metainfo)
    .filter((pluginName) => {
      if (!source || source === 'all') return true
      return pluginName === source || sourcedPlugins.has(pluginName)
    })
    .map((pluginName) =>
      pluginTreeItem(pluginName, source, sourcedPlugins.has(pluginName)),
    )
  cache.rootItems.set(cacheKey, items)
  return items
}

/**
 * Children for a tree node id (plugin, package, section, or subsection path).
 */
export function buildTreeChildren(
  nodeId: string,
  metainfo: Metainfo = globalMetainfo,
  source?: string,
): FileTreeItem[] {
  const cache = getSchemaBrowserCache(metainfo)
  const cacheKey = `${sourceCacheKey(source)}\0${nodeId}`
  const cached = cache.treeChildren.get(cacheKey)
  if (cached) return cached

  const segments = decodeSegments(nodeId)
  if (segments.length === 0) {
    const items = buildRootTreeItems(metainfo, source)
    cache.treeChildren.set(cacheKey, items)
    return items
  }

  if (segments.length === 1) {
    const [pluginName] = segments
    const packageNames = new Set<string>()
    for (const entry of collectPackagedSections(metainfo, source)) {
      if (entry.pluginName === pluginName) packageNames.add(entry.packageName)
    }
    const labels = getShortPackageLabels([...packageNames])
    const items = [...packageNames]
      .sort((a, b) => a.localeCompare(b))
      .map((packageName) =>
        packageTreeItem(
          pluginName,
          packageName,
          labels.get(packageName) ?? packageName,
          source,
        ),
      )
    cache.treeChildren.set(cacheKey, items)
    return items
  }

  if (segments.length === 2) {
    const [pluginName, packageName] = segments
    const byName = new Map<string, SectionPackageEntry>()
    for (const entry of collectPackagedSections(metainfo, source)) {
      if (entry.pluginName !== pluginName) continue
      if (entry.packageName !== packageName) continue
      if (!byName.has(entry.section.name)) {
        byName.set(entry.section.name, entry)
      }
    }
    const items = [...byName.entries()]
      .sort(([aName, a], [bName, b]) => {
        const aInstantiable = isEntrySchemaSection(a.section)
        const bInstantiable = isEntrySchemaSection(b.section)
        if (aInstantiable !== bInstantiable) {
          return aInstantiable ? -1 : 1
        }
        return aName.localeCompare(bName)
      })
      .map(([, entry]) => sectionTreeItem(entry, source))
    cache.treeChildren.set(cacheKey, items)
    return items
  }

  const resolved = resolveDefinitionPath(nodeId, metainfo)
  if (!resolved) return []

  let section: Section | null = null
  if (isSectionDef(resolved.definition)) {
    section = resolved.definition
  } else if (isSubSectionDef(resolved.definition)) {
    section =
      typeof resolved.definition.sub_section === 'object'
        ? (resolved.definition.sub_section as Section)
        : null
  }

  if (!section?.sub_sections?.length) {
    const items: FileTreeItem[] = []
    cache.treeChildren.set(cacheKey, items)
    return items
  }

  const items = section.sub_sections
    .map((ss) => subSectionTreeItem(resolved.path, ss, source))
    .sort((a, b) => a.label.localeCompare(b.label))
  cache.treeChildren.set(cacheKey, items)
  return items
}

function findSectionEntry(
  pluginName: string,
  packageName: string,
  sectionName: string,
  metainfo: Metainfo,
): SectionPackageEntry | undefined {
  return collectPackagedSections(metainfo).find(
    (entry) =>
      entry.pluginName === pluginName &&
      entry.packageName === packageName &&
      entry.section.name === sectionName,
  )
}

function ownerSectionOf(current: SchemaDefinition): Section | null {
  if (isSectionDef(current)) return current
  if (isSubSectionDef(current) && typeof current.sub_section === 'object') {
    return current.sub_section as Section
  }
  return null
}

/**
 * Resolve a schemas splat path to a definition.
 *
 * Paths:
 * - `{plugin}` / `{plugin}/{package}` → null (see `resolveSchemaGroup`)
 * - `{plugin}/{package}/{Section}`
 * - `{plugin}/{package}/{Section}/{sub}[/{sub}...]`
 * - `{plugin}/{package}/{Section}/.../q/{quantity}`
 */
export function resolveDefinitionPath(
  splat: string | undefined,
  metainfo: Metainfo = globalMetainfo,
): ResolvedSchemaPath | null {
  if (!splat) return null
  const segments = decodeSegments(splat)
  if (segments.length < 3) return null

  const [pluginName, packageName, sectionName] = segments
  const entry = findSectionEntry(pluginName, packageName, sectionName, metainfo)
  if (!entry) return null

  let path = sectionPath(entry)
  let current: SchemaDefinition = entry.section
  let i = 3

  while (i < segments.length) {
    const segment = segments[i]

    // Legacy path marker support: .../ss/name or .../q/name
    if (segment === 'q') {
      const quantityName = segments[i + 1]
      if (!quantityName) return null
      const ownerSection = ownerSectionOf(current)
      if (!ownerSection) return null
      const quantity =
        ownerSection.all_quantities?.[quantityName] ||
        ownerSection.quantities?.find((q) => q.name === quantityName)
      if (!quantity) return null
      path = `${path}/q/${quantityName}`
      return {definition: quantity, path}
    }

    if (segment === 'ss') {
      const subName = segments[i + 1]
      if (!subName) return null
      const ownerSection = ownerSectionOf(current)
      if (!ownerSection) return null
      const subSection =
        ownerSection.all_sub_sections?.[subName] ||
        ownerSection.sub_sections?.find((ss) => ss.name === subName)
      if (!subSection) return null
      path = `${path}/${subName}`
      current = subSection
      i += 2
      continue
    }

    const ownerSection = ownerSectionOf(current)
    if (!ownerSection) return null

    // Prefer subsection name; quantity via explicit q/ only when ambiguous
    const subSection =
      ownerSection.all_sub_sections?.[segment] ||
      ownerSection.sub_sections?.find((ss) => ss.name === segment)
    if (subSection) {
      path = `${path}/${segment}`
      current = subSection
      i += 1
      continue
    }

    const quantity =
      ownerSection.all_quantities?.[segment] ||
      ownerSection.quantities?.find((q) => q.name === segment)
    if (quantity) {
      path = `${path}/q/${segment}`
      return {definition: quantity, path}
    }

    return null
  }

  return {definition: current, path}
}

/**
 * Build a schemas URL path for a definition, using `currentPath` as parent
 * context when navigating to a nested quantity/subsection.
 */
export function getPathForDefinition(
  def: SchemaDefinition,
  currentPath?: string,
  metainfo: Metainfo = globalMetainfo,
): string | null {
  if (isSectionDef(def)) {
    // A package guessed from `m_def`/qualified name is not always a real,
    // indexed package (e.g. `ArchiveSection` resolves to real data but has
    // no curated package/aliases), so it must be verified before use.
    const entries = collectPackagedSections(metainfo)
    const packageName = getPackageNameFromSection(def)
    const match =
      entries.find(
        (entry) =>
          entry.packageName === packageName && entry.section.name === def.name,
      ) ??
      entries.find(
        (entry) =>
          entry.section.m_def === def.m_def || entry.section.name === def.name,
      )
    return match ? sectionPath(match) : null
  }

  if (isSubSectionDef(def)) {
    if (currentPath) {
      const parent = currentPath.replace(/\/q\/[^/]+$/, '')
      const resolved = resolveDefinitionPath(parent, metainfo)
      if (
        resolved &&
        (isSectionDef(resolved.definition) ||
          isSubSectionDef(resolved.definition))
      ) {
        return `${resolved.path}/${def.name}`
      }
    }
    const sectionDef =
      typeof def.sub_section === 'object' ? (def.sub_section as Section) : null
    if (sectionDef) {
      return getPathForDefinition(sectionDef, undefined, metainfo)
    }
    return null
  }

  if (isQuantityDef(def)) {
    if (currentPath) {
      const parent = currentPath.replace(/\/q\/[^/]+$/, '')
      const resolved = resolveDefinitionPath(parent, metainfo)
      if (resolved) {
        return `${resolved.path}/q/${def.name}`
      }
    }
    return null
  }

  return null
}

export function getHrefForDefinition(
  def: SchemaDefinition,
  currentPath?: string,
  source?: string,
  metainfo: Metainfo = globalMetainfo,
): string | null {
  const path = getPathForDefinition(def, currentPath, metainfo)
  if (!path) return null
  return schemaHref(path, source)
}

function nodeHasChildren(
  id: string,
  metainfo: Metainfo,
  source?: string,
): boolean {
  return buildTreeChildren(id, metainfo, source).length > 0
}

/**
 * Ids to expand for a selected path: every ancestor, plus the path's own
 * node when it can itself be expanded (has children in the tree) — so
 * navigating into, or reloading on, a section (or package) with subsections
 * opens its list too.
 */
export function getExpandedIdsForPath(
  path: string | undefined,
  metainfo: Metainfo = globalMetainfo,
  source?: string,
): string[] {
  if (!path) return []
  const segments = decodeSegments(path)
  const ids: string[] = []
  let current = ''
  for (let i = 0; i < segments.length; i++) {
    const segment = segments[i]
    if (segment === 'q') break
    if (segment === 'ss') {
      // Skip legacy marker; next segment is the real name
      continue
    }
    current = current ? `${current}/${segment}` : segment
    ids.push(current)
  }
  if (ids.length === 0) return []

  const leaf = ids[ids.length - 1]
  const ancestors = ids.slice(0, -1)
  return nodeHasChildren(leaf, metainfo, source)
    ? [...ancestors, leaf]
    : ancestors
}

export function encodeSchemaPath(parts: string[]): string {
  return encodeSegments(parts)
}

export function getTreePage(
  items: FileTreeItem[],
  id: string | undefined,
  pageSize: number,
): number {
  if (!id) return 1
  const index = items.findIndex((item) => item.id === id)
  return index === -1 ? 1 : Math.floor(index / pageSize) + 1
}

export function paginateTreeItems(
  items: FileTreeItem[],
  page: number,
  pageSize: number,
): {pageItems: FileTreeItem[]; pagination: PaginationType} {
  const clampedPage = Math.max(page, 1)
  const start = (clampedPage - 1) * pageSize
  return {
    pageItems: items.slice(start, start + pageSize),
    pagination: {
      page: clampedPage,
      page_size: pageSize,
      total: items.length,
      order: 'asc',
    },
  }
}

export type SchemaTreeNavigation = {
  selectedNode: string
  idsToExpand: string[]
  targetRootPage: number | undefined
  folderPageTargets: Map<string, number>
}

/** Selected node, ids to expand, and their pagination targets, derived once. */
export function computeSchemaTreeNavigation(
  path: string,
  source: string | undefined,
  allRootItems: FileTreeItem[],
  pageSize: number,
  metainfo: Metainfo = globalMetainfo,
): SchemaTreeNavigation {
  const resolved = path ? resolveDefinitionPath(path, metainfo) : null
  // Quantities aren't tree nodes; target their owning section instead.
  const resolvedNode = resolved?.path.replace(/\/q\/[^/]+$/, '')
  const group = resolvedNode ? null : resolveSchemaGroup(path, metainfo)
  const groupNode =
    group?.kind === 'package'
      ? encodeSegments([group.pluginName, group.packageName])
      : group?.pluginName
  const selectedNode = path
    ? (resolvedNode ?? groupNode ?? getSchemaPathRoot(path) ?? '')
    : ''

  const idsToExpand = getExpandedIdsForPath(path, metainfo, source)

  const pathRoot = getSchemaPathRoot(path)
  const targetRootPage = pathRoot
    ? getTreePage(allRootItems, pathRoot, pageSize)
    : undefined

  const folderPageTargets = new Map<string, number>()
  if (idsToExpand.length > 0) {
    const chainTargets = [...idsToExpand.slice(1), resolvedNode]
    idsToExpand.forEach((id, index) => {
      const fullChildren = buildTreeChildren(id, metainfo, source)
      folderPageTargets.set(
        id,
        getTreePage(fullChildren, chainTargets[index], pageSize),
      )
    })
  }

  return {selectedNode, idsToExpand, targetRootPage, folderPageTargets}
}

/** Path one level up, or null at a plugin root. */
export function getParentSchemaPath(path: string | undefined): string | null {
  if (!path) return null
  const segments = decodeSegments(path)
  segments.pop()
  const marker = segments[segments.length - 1]
  if (marker === 'q' || marker === 'ss') {
    segments.pop()
  }
  if (segments.length === 0) return null
  return encodeSegments(segments)
}
