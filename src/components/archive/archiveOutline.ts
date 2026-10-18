import {EntryRequest, MSectionRequest} from '../../models/graphRequestModels'
import {
  ArchiveResponseOptions,
  MSectionResponse,
} from '../../models/graphResponseModels'
import {
  Section as SectionDefinition,
  SubSection as SubSectionDefinition,
  subSectionMDef,
} from '../../utils/metainfo'
import {getPropertyLabel} from '../editor/PropertyEditor'
import {getSubSectionLabel} from '../editor/subSectionLabel'
import {PaginationType} from '../page/CustomPagination'
import {FileTreeItem} from '../page/FilesTreeContext'
import {
  ArchiveChangeWithOldValue,
  createSectionDefinitionResolver,
  getSectionDefinition,
  tryGetDefinition,
} from './useArchive'

/**
 * Helpers for the archive tree. The tree only shows subsections. It is a view
 * of the archive store: the structure of the sections on the current path is
 * loaded together with the displayed section (see `withArchiveStructure` and
 * `fetchArchive`), the structure of other nodes on demand
 * (`createArchiveStructureRequest`, `fetchArchiveStructure`).
 *
 * The raw archive of the store (`sourceArchive`) tells what was loaded: a
 * section that was not walked is a `__INTERNAL__` reference string, a paged
 * repeating subsection is a sparse array whose total is reported in the
 * `m_response` of its parent. The definitions tell subsections from quantities.
 * Nodes with unsaved changes are listed from the processed archive instead.
 *
 * Tree item ids are archive paths with index segments, e.g. `data/items/23`.
 * The root of the archive has the id `''` and is not shown as an item.
 */

export const OUTLINE_PAGE_SIZE = 20

/** `section` items are sections (incl. items of repeating subsections), `list`
 * items are repeating subsections. */
export type ArchiveTreeItemKind = 'section' | 'list'

export type ArchiveTreeItem = FileTreeItem & {
  kind: ArchiveTreeItemKind
  children?: ArchiveTreeItem[]
  /** The children are listed from local values: the node has local changes. */
  local?: boolean
  /** The only item of a repeating subsection, shown in place of the list. The
   * list is the parent path of the item. */
  onlyItem?: boolean
}

export type ArchiveTreeChildren = {
  items: ArchiveTreeItem[]
  pagination: PaginationType
}

const isIndex = (segment: string) => /^\d+$/.test(segment)

/**
 * Normalizes an archive path from the route: removes surrounding slashes and
 * converts the legacy `name:index` and `name[index]` notations to `name/index`.
 */
export function normalizeOutlinePath(path: string | undefined): string {
  return (path || '')
    .split('/')
    .filter(Boolean)
    .flatMap((segment) => {
      const match =
        segment.match(/^(.+)\[(\d+)\]$/) || segment.match(/^(.+):(\d+)$/)
      return match ? [match[1], match[2]] : [segment]
    })
    .join('/')
}

function joinPath(parent: string, child: string | number) {
  return parent ? `${parent}/${child}` : `${child}`
}

function parentPath(path: string) {
  return path.split('/').slice(0, -1).join('/')
}

function lastSegment(path: string) {
  return path.split('/').pop() as string
}

/** The ids of all nodes on the given path, including the path itself. */
export function getPathIds(path: string): string[] {
  const segments = normalizeOutlinePath(path).split('/').filter(Boolean)
  return segments.map((_, index) => segments.slice(0, index + 1).join('/'))
}

/** Groups path segments into request keys, e.g. `items/23` into `items[23]`. */
function toRequestParts(path: string) {
  const segments = normalizeOutlinePath(path).split('/').filter(Boolean)
  const parts: {name: string; index?: string}[] = []
  for (let i = 0; i < segments.length; i++) {
    if (i + 1 < segments.length && isIndex(segments[i + 1])) {
      parts.push({name: segments[i], index: segments[i + 1]})
      i++
    } else {
      parts.push({name: segments[i]})
    }
  }
  return parts
}

/*
 * Requests
 * --------
 */

/**
 * The request of the structure of a node. A section is walked two levels deep,
 * so that the kinds of its children and whether they have children of their own
 * are known. A repeating subsection is walked one level deep: its items and
 * their children. Of the quantities only those that label a section are loaded,
 * so that items are labeled as in the section editor before they are visited.
 * The page size bounds the lists.
 */
function structureRequest(
  kind: ArchiveTreeItemKind,
  pagination: Record<string, unknown>,
): MSectionRequest['m_request'] {
  return {
    directive: 'plain',
    m_def_format: 'short',
    include_quantities: false,
    include_label_quantities: true,
    depth: kind === 'section' ? 2 : 1,
    pagination,
  } as MSectionRequest['m_request']
}

/**
 * Adds the structure of the archive tree to the content request of a section:
 * the root and the sections on the path are walked two levels deep with only
 * their label quantities, a repeating subsection on the path is listed at the page that
 * contains the path. The displayed section itself keeps its content request
 * and asks for its quantities explicitly, as it would inherit their exclusion.
 */
export function withArchiveStructure(
  request: EntryRequest,
  path: string,
  pageSize: number = OUTLINE_PAGE_SIZE,
): EntryRequest {
  const copy = structuredClone(request)
  let node = copy.archive as MSectionRequest
  for (const part of toRequestParts(path)) {
    const key =
      part.index !== undefined ? `${part.name}[${part.index}]` : part.name
    const child = node[key] as MSectionRequest | undefined
    if (!child) break
    node.m_request = structureRequest('section', {page_size: pageSize})
    if (part.index !== undefined) {
      node[part.name] = {
        m_request: structureRequest('list', {
          page_size: pageSize,
          page_containing: parseInt(part.index),
        }),
      }
    }
    node = child
  }
  if (node !== copy.archive) {
    // settings are inherited by requested children, the displayed section
    // must ask for its quantities again
    node.m_request = {
      ...node.m_request,
      include_quantities: true,
    } as MSectionRequest['m_request']
  }
  return copy
}

/**
 * Creates a request that loads the structure of a single node: a section, or
 * a repeating subsection at the given page. Only repeating subsections are
 * paged by the server, the page size bounds the lists below a section.
 */
export function createArchiveStructureRequest(
  id: string,
  page: number,
  kind: ArchiveTreeItemKind,
  pageSize: number = OUTLINE_PAGE_SIZE,
): MSectionRequest {
  const listing = {
    m_request: structureRequest(
      kind,
      kind === 'list' ? {page, page_size: pageSize} : {page_size: pageSize},
    ),
  }
  const parts = toRequestParts(id)
  if (parts.length === 0) {
    return listing
  }
  const root: MSectionRequest = {}
  let current = root
  parts.forEach((part, index) => {
    const key =
      part.index !== undefined ? `${part.name}[${part.index}]` : part.name
    const node: MSectionRequest = index === parts.length - 1 ? listing : {}
    current[key] = node
    current = node
  })
  return root
}

/*
 * The tree as a view of the store
 * -------------------------------
 */

/** The minimal interface of the `Archive` store used by the tree. */
export type ArchiveStoreView = {
  archive: MSectionResponse
  sourceArchive: MSectionResponse
  changeStack: ArchiveChangeWithOldValue[]
  /** Saved changes that the raw archive does not reflect yet. */
  savedChanges?: ArchiveChangeWithOldValue[]
  getValue: <T = unknown>(path: string) => T | undefined
  getSourceValue: <T = unknown>(path: string) => T | undefined
}

export type ArchiveTreeOptions = {
  /** The archive path of the displayed section. */
  path: string
  /** The pages chosen for nodes, by id. Nodes without a page show the page
   * that contains the path, otherwise the first page. */
  pages: Map<string, number>
  /** The route of the archive root, used to build the links of tree items. */
  hrefBase: string
  pageSize?: number
  /** Show the names of subsections instead of their labels. */
  technicalView?: boolean
}

type Context = {
  store: ArchiveStoreView
  pathIds: Set<string>
  segments: string[]
  pages: Map<string, number>
  hrefBase: string
  pageSize: number
  technicalView: boolean
  /** Resolves `m_def` values and `sub_section`s against the raw archive. */
  resolve: (definition: unknown) => SectionDefinition | undefined
  /** Sections and lists whose subsections changed locally. */
  dirtySections: Set<string>
  dirtyLists: Set<string>
  /** Subsections that did not exist before, shown as unsaved. */
  addedIds: Set<string>
  /** The sections that local changes added or changed, and their ancestors. */
  localIds: Set<string>
}

function isObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

/** In the raw archive, a section that was not walked is a reference string. */
function isReference(value: unknown): value is string {
  return typeof value === 'string' && value.startsWith('__INTERNAL__:')
}

function isSubSectionDefinition(
  definition: unknown,
): definition is SubSectionDefinition {
  return (
    !!definition &&
    ((definition as SubSectionDefinition).m_def === subSectionMDef ||
      'sub_section' in (definition as object))
  )
}

/** The subsection definitions of a section, by name. */
function subSectionDefinitions(definition: SectionDefinition | undefined) {
  const result: Record<string, SubSectionDefinition> = {}
  for (const source of [
    definition?.all_sub_sections,
    definition?.all_properties,
  ]) {
    for (const [name, property] of Object.entries(source || {})) {
      if (name in result) continue
      if (isSubSectionDefinition(property)) result[name] = property
    }
  }
  return result
}

function tryGetSectionDefinition(archive: MSectionResponse, path: string) {
  try {
    return getSectionDefinition(archive, path)
  } catch {
    return undefined
  }
}

/**
 * The definition of a raw section value: its own `m_def` if it has one,
 * otherwise the section definition of the subsection it is an instance of.
 */
function sectionDefinitionOf(
  context: Context,
  value: unknown,
  subSection: SubSectionDefinition | undefined,
) {
  return (
    context.resolve(isObject(value) ? value.m_def : undefined) ??
    context.resolve(subSection?.sub_section)
  )
}

/**
 * The present subsections of a section value, in the order of the section's
 * definition. The order of the keys of the value is not used: it depends on the
 * order in which responses were merged into the store. Without a definition,
 * objects, arrays and references are taken for subsections, in key order.
 */
function presentSubSections(
  definition: SectionDefinition | undefined,
  value: Record<string, unknown>,
): [string, unknown, SubSectionDefinition | undefined][] {
  const result: [string, unknown, SubSectionDefinition | undefined][] = []
  if (definition) {
    for (const [name, subSection] of Object.entries(
      subSectionDefinitions(definition),
    )) {
      const child = value[name]
      if (child === null || child === undefined) continue
      result.push([name, child, subSection])
    }
    return result
  }
  for (const [name, child] of Object.entries(value)) {
    if (name.startsWith('m_') || child === null || child === undefined) continue
    if (typeof child === 'object' || isReference(child)) {
      result.push([name, child, undefined])
    }
  }
  return result
}

function hasReferences(
  subSections: [string, unknown, SubSectionDefinition | undefined][],
) {
  return subSections.some(([, value]) => isReference(value))
}

function isList(definition: SubSectionDefinition | undefined, value: unknown) {
  return definition ? Boolean(definition.repeats) : Array.isArray(value)
}

function pageOf(position: number, pageSize: number) {
  return Math.floor(position / pageSize) + 1
}

/** The next segment of the displayed path below the node, if the node is on
 * the path. */
function nextPathSegment(context: Context, id: string) {
  if (id !== '' && !context.pathIds.has(id)) return undefined
  const depth = id === '' ? 0 : id.split('/').length
  return context.segments[depth]
}

function pageFor(context: Context, id: string, position: number | undefined) {
  return (
    context.pages.get(id) ??
    (position !== undefined && position >= 0
      ? pageOf(position, context.pageSize)
      : 1)
  )
}

function paginate(
  context: Context,
  id: string,
  items: ArchiveTreeItem[],
  position: number | undefined,
): ArchiveTreeChildren {
  const page = Math.min(
    pageFor(context, id, position),
    Math.max(1, Math.ceil(items.length / context.pageSize)),
  )
  return {
    items: items.slice((page - 1) * context.pageSize, page * context.pageSize),
    pagination: {
      page,
      page_size: context.pageSize,
      total: items.length,
      order: 'asc',
    },
  }
}

function withChildren(children: ArchiveTreeChildren | undefined) {
  if (!children) return {}
  return {
    children: children.items,
    pagination: children.pagination,
    isEmpty: children.pagination.total === 0,
    isLeaf: children.pagination.total === 0,
  }
}

/** The label of a subsection, as the section editor shows it. */
function subSectionLabel(
  context: Context,
  name: string,
  subSection: SubSectionDefinition | undefined,
) {
  return getPropertyLabel(name, subSection, context.technicalView)
}

/** The label of an item in a repeating subsection, as the section editor
 * shows it. The numeric index remains the fallback when neither the configured
 * label quantity nor another identifying quantity has a value. */
function repeatingSubSectionItemLabel(
  value: unknown,
  index: number,
  definition: SectionDefinition | undefined,
) {
  return (
    getSubSectionLabel(
      isObject(value) ? (value as MSectionResponse) : undefined,
      definition,
    ) ?? `${index}`
  )
}

/**
 * A list item. `definition` is the section definition of its items, if known.
 * A list with a single item is shown as that item, labeled as the list, like
 * the section editor does.
 */
function listItem(
  context: Context,
  id: string,
  label: string,
  definition?: SectionDefinition,
): ArchiveTreeItem {
  const children = nodeChildren(context, id, 'list', definition)
  if (children?.pagination.total === 1 && children.items.length === 1) {
    return {
      ...children.items[0],
      label,
      onlyItem: true,
      ...(context.addedIds.has(id) && {emphasized: true}),
    }
  }
  return {
    id,
    kind: 'list',
    m_is: 'Directory',
    label,
    // repeating subsections have no page of their own
    href: '',
    ...(context.addedIds.has(id) && {emphasized: true}),
    ...(context.dirtyLists.has(id) && {local: true}),
    ...withChildren(children),
  }
}

/** A section item. `definition` is its section definition, if known. */
function sectionItem(
  context: Context,
  id: string,
  label: string,
  leaf: {isLeaf?: boolean},
  definition?: SectionDefinition,
): ArchiveTreeItem {
  return {
    id,
    kind: 'section',
    m_is: 'Directory',
    label,
    href: joinPath(context.hrefBase, id),
    ...(context.addedIds.has(id) && {emphasized: true}),
    ...(context.dirtySections.has(id) && {local: true}),
    ...leaf,
    ...withChildren(nodeChildren(context, id, 'section', definition)),
  }
}

/**
 * The children of a node. Nodes with unsaved changes are listed from the
 * processed archive, all others from the raw archive. `undefined` if the node
 * was not loaded. `definition` is the section definition of the node (of the
 * items of a list); definitions are resolved top-down while listing.
 */
function nodeChildren(
  context: Context,
  id: string,
  kind: ArchiveTreeItemKind,
  definition?: SectionDefinition,
): ArchiveTreeChildren | undefined {
  if (kind === 'list') {
    return context.dirtyLists.has(id)
      ? localListListing(context, id)
      : rawListListing(context, id, definition)
  }
  return context.dirtySections.has(id)
    ? localSectionListing(context, id)
    : rawSectionListing(
        context,
        id,
        // below a node with unsaved changes the definition was not passed down
        definition ?? tryGetSectionDefinition(context.store.sourceArchive, id),
      )
}

/** `isLeaf` of a raw section value: a walked section without subsections.
 * Unknown if the section is only a reference. */
function rawLeafFlag(
  value: unknown,
  definition: SectionDefinition | undefined,
) {
  if (!isObject(value)) return {}
  // empty repeating subsections are not shown and do not count
  const shown = presentSubSections(definition, value).filter(
    ([, child]) => !(Array.isArray(child) && child.length === 0),
  )
  return {isLeaf: shown.length === 0}
}

function rawSectionListing(
  context: Context,
  id: string,
  definition: SectionDefinition | undefined,
): ArchiveTreeChildren | undefined {
  const raw = context.store.getSourceValue(id)
  if (!isObject(raw)) return undefined
  // the raw archive starts empty, the root is loaded once it has keys
  if (id === '' && Object.keys(raw).length === 0) return undefined
  const subSections = presentSubSections(definition, raw)
  // A section whose subsections are only referenced was walked one level
  // deep: whether its children have children is not known. It is listed once
  // its structure is loaded, which happens when it is expanded.
  if (id !== '' && hasReferences(subSections)) return undefined
  const items: ArchiveTreeItem[] = []
  for (const [name, value, subSection] of subSections) {
    const childId = joinPath(id, name)
    if (isList(subSection, value)) {
      if (isEmptyList(context, childId)) continue
      items.push(
        listItem(
          context,
          childId,
          subSectionLabel(context, name, subSection),
          context.resolve(subSection?.sub_section),
        ),
      )
    } else {
      const childDefinition = sectionDefinitionOf(context, value, subSection)
      items.push(
        sectionItem(
          context,
          childId,
          subSectionLabel(context, name, subSection),
          rawLeafFlag(value, childDefinition),
          childDefinition,
        ),
      )
    }
  }
  const next = nextPathSegment(context, id)
  const position = next
    ? items.findIndex((item) => item.id === joinPath(id, next))
    : -1
  return paginate(context, id, items, position >= 0 ? position : undefined)
}

function countItems(value: unknown) {
  return Array.isArray(value)
    ? value.filter((entry) => entry !== null && entry !== undefined).length
    : 0
}

/**
 * Whether a repeating subsection has no items. Empty repeating subsections are
 * not shown. A list whose items changed locally is judged by its local value.
 * Otherwise the raw archive decides: in the processed archive a list that was
 * not loaded is an empty array as well.
 */
function isEmptyList(context: Context, id: string) {
  if (!context.dirtyLists.has(id)) {
    const raw = context.store.getSourceValue(id)
    if (isReference(raw)) return false
    if (Array.isArray(raw)) return rawListTotal(context.store, id, raw) === 0
  }
  return countItems(context.store.getValue(id)) === 0
}

/** The total of a raw list: reported by the parent section if the list is
 * paged, otherwise its length. */
function rawListTotal(store: ArchiveStoreView, id: string, raw: unknown[]) {
  const parent = store.getSourceValue(parentPath(id))
  const reported = isObject(parent)
    ? (parent.m_response as ArchiveResponseOptions | undefined)
        ?.subsection_lists?.[lastSegment(id)]?.pagination?.total
    : undefined
  return reported ?? raw.length
}

/**
 * The items of a repeating subsection on the current page. The raw list may be
 * sparse: its items outside the loaded pages are `null`. A page that is not
 * loaded has no items, which makes the tree load it when it is shown.
 */
function rawListListing(
  context: Context,
  id: string,
  definition: SectionDefinition | undefined,
): ArchiveTreeChildren | undefined {
  const raw = context.store.getSourceValue(id)
  if (!Array.isArray(raw)) return undefined
  // below a node with unsaved changes the definition was not passed down
  const itemDefinition =
    definition ??
    (raw.length > 0
      ? tryGetSectionDefinition(context.store.sourceArchive, joinPath(id, 0))
      : undefined)
  const total = rawListTotal(context.store, id, raw)
  const next = nextPathSegment(context, id)
  const page = Math.min(
    pageFor(context, id, next !== undefined ? parseInt(next) : undefined),
    Math.max(1, Math.ceil(total / context.pageSize)),
  )
  const start = (page - 1) * context.pageSize
  const end = Math.min(start + context.pageSize, total)
  const items: ArchiveTreeItem[] = []
  for (let index = start; index < end; index++) {
    const entry = raw[index]
    if (entry === null || entry === undefined) {
      items.length = 0
      break
    }
    const itemId = joinPath(id, index)
    // an item may be an instance of a more specific section
    const entryDefinition =
      context.resolve(isObject(entry) ? entry.m_def : undefined) ??
      itemDefinition
    items.push(
      sectionItem(
        context,
        itemId,
        repeatingSubSectionItemLabel(entry, index, entryDefinition),
        rawLeafFlag(entry, entryDefinition),
        entryDefinition,
      ),
    )
  }
  return {
    items,
    pagination: {page, page_size: context.pageSize, total, order: 'asc'},
  }
}

/** Whether the structure of a node is loaded, for lists at the given page. */
export function isStructureLoaded(
  store: ArchiveStoreView,
  id: string,
  kind: ArchiveTreeItemKind,
  page: number,
  pageSize: number = OUTLINE_PAGE_SIZE,
): boolean {
  const raw = store.getSourceValue(id)
  if (kind === 'section') {
    // walked, and so are its subsections
    return (
      isObject(raw) &&
      !hasReferences(
        presentSubSections(
          tryGetSectionDefinition(store.sourceArchive, id),
          raw,
        ),
      )
    )
  }
  if (!Array.isArray(raw)) return false
  const total = rawListTotal(store, id, raw)
  const start = (page - 1) * pageSize
  const end = Math.min(start + pageSize, total)
  for (let index = start; index < end; index++) {
    if (raw[index] === null || raw[index] === undefined) return false
  }
  return true
}

/*
 * Local (unsaved) changes
 * -----------------------
 * Unsaved changes live in the processed archive of the store. Nodes whose
 * subsections are affected by a change are "dirty": their listing is computed
 * from the store's current local value.
 */

function getPropertyDefinition(store: ArchiveStoreView, path: string) {
  return tryGetDefinition(store.archive, path)?.[1]
}

/** The present subsections of a locally loaded section value. */
function localSubSections(
  store: ArchiveStoreView,
  id: string,
  value: Record<string, unknown>,
) {
  const subSections: {
    name: string
    child: unknown
    definition: SubSectionDefinition
  }[] = []
  // in the order of the definition, like the listings of the raw archive
  const sectionDefinition = tryGetSectionDefinition(store.archive, id)
  if (sectionDefinition) {
    for (const [name, child, definition] of presentSubSections(
      sectionDefinition,
      value,
    )) {
      if (definition) subSections.push({name, child, definition})
    }
    return subSections
  }
  for (const [name, child] of Object.entries(value)) {
    if (name.startsWith('m_') || child === undefined || child === null) {
      continue
    }
    const definition = getPropertyDefinition(store, joinPath(id, name))
    if (!isSubSectionDefinition(definition)) continue
    subSections.push({name, child, definition})
  }
  return subSections
}

/**
 * `isLeaf` of a local section value. Unknown (`{}`) if the value is not
 * loaded in the store, e.g. only a reference to it.
 */
function localLeafFlag(context: Context, id: string, value: unknown) {
  if (!isObject(value)) return {}
  const shown = localSubSections(context.store, id, value).filter(
    ({name, definition}) =>
      !(definition.repeats && isEmptyList(context, joinPath(id, name))),
  )
  return {isLeaf: shown.length === 0}
}

function localSectionListing(
  context: Context,
  id: string,
): ArchiveTreeChildren | undefined {
  const value = context.store.getValue(id)
  if (!isObject(value)) return undefined
  const raw = context.store.getSourceValue(id)
  const items: ArchiveTreeItem[] = []
  for (const {name, child, definition} of localSubSections(
    context.store,
    id,
    value,
  )) {
    const childId = joinPath(id, name)
    // The local value may still have a subsection that the server removed
    // since it was loaded. The raw archive knows: the subsection is only
    // listed if the server has it or a local change created it.
    if (isObject(raw) && !(name in raw) && !context.localIds.has(childId)) {
      continue
    }
    if (definition.repeats) {
      // e.g. the last item was removed
      if (isEmptyList(context, childId)) continue
      items.push(
        listItem(context, childId, subSectionLabel(context, name, definition)),
      )
    } else {
      items.push(
        sectionItem(
          context,
          childId,
          subSectionLabel(context, name, definition),
          leafFlag(context, childId, child),
        ),
      )
    }
  }
  const next = nextPathSegment(context, id)
  const position = next
    ? items.findIndex((item) => item.id === joinPath(id, next))
    : -1
  return paginate(context, id, items, position >= 0 ? position : undefined)
}

/**
 * `isLeaf` of a section below a node with unsaved changes. A section with
 * changes of its own is judged by its local value. Any other section by the
 * raw archive: in the processed archive a section that was not loaded has no
 * subsections either.
 */
function leafFlag(context: Context, id: string, localValue: unknown) {
  if (!context.dirtySections.has(id)) {
    const raw = context.store.getSourceValue(id)
    if (isObject(raw) || isReference(raw)) {
      return rawLeafFlag(
        raw,
        tryGetSectionDefinition(context.store.sourceArchive, id),
      )
    }
  }
  return localLeafFlag(context, id, localValue)
}

function localListListing(
  context: Context,
  id: string,
): ArchiveTreeChildren | undefined {
  const value = context.store.getValue(id)
  if (!Array.isArray(value)) return undefined
  const listDefinition = getPropertyDefinition(context.store, id)
  const declaredItemDefinition = isSubSectionDefinition(listDefinition)
    ? context.resolve(listDefinition.sub_section)
    : undefined
  const items: ArchiveTreeItem[] = []
  value.forEach((entry, index) => {
    if (entry === undefined || entry === null) return
    const itemId = joinPath(id, index)
    const itemDefinition =
      context.resolve(isObject(entry) ? entry.m_def : undefined) ??
      declaredItemDefinition
    items.push(
      sectionItem(
        context,
        itemId,
        repeatingSubSectionItemLabel(entry, index, itemDefinition),
        leafFlag(context, itemId, entry),
        itemDefinition,
      ),
    )
  })
  const next = nextPathSegment(context, id)
  return paginate(
    context,
    id,
    items,
    next !== undefined ? parseInt(next) : undefined,
  )
}

/**
 * The nodes affected by local changes: unsaved ones, and saved ones that the
 * raw archive does not reflect yet. Only unsaved additions are marked.
 */
function dirtyNodes(store: ArchiveStoreView) {
  const dirtySections = new Set<string>()
  const dirtyLists = new Set<string>()
  const addedIds = new Set<string>()
  const localIds = new Set<string>()
  const saved = store.savedChanges || []

  for (const [index, change] of [...saved, ...store.changeStack].entries()) {
    const path = normalizeOutlinePath(change.path)
    if (change.action === 'upsert') {
      getPathIds(path).forEach((id) => localIds.add(id))
    }
    if (index < saved.length) {
      // not marked as unsaved
    } else if (change.action === 'upsert' && change.oldValue === undefined) {
      addedIds.add(path)
    } else if (change.action === 'remove') {
      addedIds.delete(path)
    }
    const segments = path.split('/')
    const last = segments[segments.length - 1]
    const parent = parentPath(path)
    if (isIndex(last)) {
      // an item of a repeating subsection was added or removed
      dirtyLists.add(parent)
      dirtySections.add(parentPath(parent))
      if (change.action !== 'remove') dirtySections.add(path)
      continue
    }
    const definition = getPropertyDefinition(store, path)
    if (isSubSectionDefinition(definition)) {
      dirtySections.add(parent)
      if (definition.repeats) dirtyLists.add(path)
      else if (change.action !== 'remove') dirtySections.add(path)
    }
  }
  return {dirtySections, dirtyLists, addedIds, localIds}
}

/**
 * The archive tree as a view of the store: the items of the root and,
 * recursively, of every loaded node. `undefined` if the root is not loaded.
 */
export function archiveTreeFromStore(
  store: ArchiveStoreView,
  {
    path,
    pages,
    hrefBase,
    pageSize = OUTLINE_PAGE_SIZE,
    technicalView = false,
  }: ArchiveTreeOptions,
): ArchiveTreeChildren | undefined {
  const normalizedPath = normalizeOutlinePath(path)
  const definitions = createSectionDefinitionResolver(store.sourceArchive)
  const context: Context = {
    store,
    pathIds: new Set(getPathIds(normalizedPath)),
    segments: normalizedPath.split('/').filter(Boolean),
    pages,
    hrefBase,
    pageSize,
    technicalView,
    resolve: definitions.resolve,
    ...dirtyNodes(store),
  }
  return nodeChildren(context, '', 'section', definitions.root)
}

export function findItem(
  items: ArchiveTreeItem[] | undefined,
  id: string,
): ArchiveTreeItem | undefined {
  for (const item of items || []) {
    if (item.id === id) return item
    if (id.startsWith(`${item.id}/`)) return findItem(item.children, id)
  }
  return undefined
}
