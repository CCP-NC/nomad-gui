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

function matchesSource(packageName: string, source?: string): boolean {
  if (!source || source === 'all') return true
  return (
    packageName === source ||
    packageName.startsWith(`${source}.`) ||
    getPackagePrefix(packageName) === source
  )
}

type SectionPackageEntry = {
  section: Section
  packageName: string
}

type SchemaBrowserCache = {
  metainfoVersion: number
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
  return mergeExpandedIds(expandedIds, getExpandedIdsForPath(path, metainfo, source))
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
    if (!matchesSource(packageName, source)) continue
    entries.push({section, packageName})
  }
  cache.packagedSections.set(cacheKey, entries)
  return entries
}

/** Distinct package prefixes for the source filter. */
export function getPackagePrefixes(
  metainfo: Metainfo = globalMetainfo,
): string[] {
  const prefixes = new Set<string>()
  for (const {packageName} of collectPackagedSections(metainfo)) {
    prefixes.add(getPackagePrefix(packageName))
  }
  return [...prefixes].sort((a, b) => a.localeCompare(b))
}

/** Distinct package names, optionally filtered by source prefix. */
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

export type PackagePrefixStats = {
  /** Distinct real packages grouped under this prefix. */
  subPackageCount: number
  /** Distinct top-level sections shown as tree children for this prefix. */
  sectionCount: number
  quantityCount: number
}

/**
 * Client-side stats for a package-prefix tree node (`nomad`, `runschema`, …).
 * Sections are deduped by name to match what `buildTreeChildren` lists as
 * children for the same prefix.
 */
export function getPackagePrefixStats(
  prefix: string,
  metainfo: Metainfo = globalMetainfo,
  source?: string,
): PackagePrefixStats {
  const packageNames = new Set<string>()
  const sectionsByName = new Map<string, Section>()
  for (const {section, packageName} of collectPackagedSections(
    metainfo,
    source,
  )) {
    if (getPackagePrefix(packageName) !== prefix) continue
    packageNames.add(packageName)
    if (!sectionsByName.has(section.name)) {
      sectionsByName.set(section.name, section)
    }
  }

  let quantityCount = 0
  for (const section of sectionsByName.values()) {
    quantityCount += section.quantities?.length || 0
  }

  return {
    subPackageCount: packageNames.size,
    sectionCount: sectionsByName.size,
    quantityCount,
  }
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

/** Browser path uses the package prefix: `runschema/Method`. */
function sectionPath(prefix: string, sectionName: string): string {
  return `${prefix}/${sectionName}`
}

function encodeSegments(parts: string[]): string {
  return parts.map(encodeURIComponent).join('/')
}

function decodeSegments(splat: string): string[] {
  return splat.split('/').filter(Boolean).map(decodeURIComponent)
}

function getPrefixForSection(section: Section): string | undefined {
  const packageName = getPackageNameFromSection(section)
  return packageName ? getPackagePrefix(packageName) : undefined
}

export function buildSearchIndex(
  metainfo: Metainfo = globalMetainfo,
  source?: string,
): SchemaSearchOption[] {
  const options: SchemaSearchOption[] = []
  const seen = new Set<string>()

  for (const {section, packageName} of collectPackagedSections(
    metainfo,
    source,
  )) {
    const prefix = getPackagePrefix(packageName)
    const path = sectionPath(prefix, section.name)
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

function prefixTreeItem(
  prefix: string,
  source: string | undefined,
  hasChildren: boolean,
): FileTreeItem {
  return {
    id: prefix,
    label: prefix,
    m_is: 'Directory',
    href: schemaHref(prefix, source),
    emphasized: true,
    ...(hasChildren ? {} : {isEmpty: true}),
  }
}

function sectionTreeItem(
  prefix: string,
  section: Section,
  source?: string,
): FileTreeItem {
  const path = sectionPath(prefix, section.name)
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
 * Root tree: package prefixes (nomad, runschema, …), filtered by source.
 */
export function buildRootTreeItems(
  metainfo: Metainfo = globalMetainfo,
  source?: string,
): FileTreeItem[] {
  const cache = getSchemaBrowserCache(metainfo)
  const cacheKey = sourceCacheKey(source)
  const cached = cache.rootItems.get(cacheKey)
  if (cached) return cached

  const prefixes = getPackagePrefixes(metainfo).filter((prefix) => {
    if (!source || source === 'all') return true
    return prefix === source || getPackagePrefix(source) === prefix
  })
  const sourcedSections = collectPackagedSections(metainfo, source)
  const items = prefixes.map((prefix) => {
    const hasChildren = sourcedSections.some(
      ({packageName}) => getPackagePrefix(packageName) === prefix,
    )
    return prefixTreeItem(prefix, source, hasChildren)
  })
  cache.rootItems.set(cacheKey, items)
  return items
}

/**
 * Children for a tree node id (prefix, section, or subsection path).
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
    const prefix = segments[0]
    const byName = new Map<string, Section>()
    for (const {section, packageName} of collectPackagedSections(
      metainfo,
      source,
    )) {
      if (getPackagePrefix(packageName) !== prefix) continue
      if (!byName.has(section.name)) {
        byName.set(section.name, section)
      }
    }
    const items = [...byName.entries()]
      .sort(([aName, aSection], [bName, bSection]) => {
        const aInstantiable = isEntrySchemaSection(aSection)
        const bInstantiable = isEntrySchemaSection(bSection)
        if (aInstantiable !== bInstantiable) {
          return aInstantiable ? -1 : 1
        }
        return aName.localeCompare(bName)
      })
      .map(([, section]) => sectionTreeItem(prefix, section, source))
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

function findSectionInPrefix(
  prefix: string,
  sectionName: string,
  metainfo: Metainfo,
): Section | undefined {
  return collectPackagedSections(metainfo).find(
    (entry) =>
      getPackagePrefix(entry.packageName) === prefix &&
      entry.section.name === sectionName,
  )?.section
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
 * - `{prefix}` → null (package overview)
 * - `{prefix}/{Section}`
 * - `{prefix}/{Section}/{sub}[/{sub}...]`
 * - `{prefix}/{Section}/.../q/{quantity}`
 */
export function resolveDefinitionPath(
  splat: string | undefined,
  metainfo: Metainfo = globalMetainfo,
): ResolvedSchemaPath | null {
  if (!splat) return null
  const segments = decodeSegments(splat)
  if (segments.length < 2) return null

  const prefix = segments[0]
  const sectionName = segments[1]
  const section = findSectionInPrefix(prefix, sectionName, metainfo)
  if (!section) return null

  let path = sectionPath(prefix, sectionName)
  let current: SchemaDefinition = section
  let i = 2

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
    // A prefix guessed from `m_def`/qualified name is not always a real,
    // indexed package (e.g. `ArchiveSection` resolves to real data but has
    // no curated package/aliases), so it must be verified before use.
    const prefix = getPrefixForSection(def)
    if (prefix && findSectionInPrefix(prefix, def.name, metainfo)) {
      return sectionPath(prefix, def.name)
    }
    const match = collectPackagedSections(metainfo).find(
      (entry) =>
        entry.section.m_def === def.m_def || entry.section.name === def.name,
    )
    if (!match) return null
    return sectionPath(getPackagePrefix(match.packageName), match.section.name)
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
  const selectedNode = path ? (resolvedNode ?? getSchemaPathRoot(path) ?? '') : ''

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

/** Path one level up, or null at a package root. */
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
