import {describe, expect, it} from 'vitest'

import {EntryRequest} from '../../models/graphRequestModels'
import {MSectionResponse} from '../../models/graphResponseModels'
import {Section as SectionDefinition} from '../../utils/metainfo'
import {addDefinitions, mockArchive} from './archive.helper'
import {
  ArchiveTreeItem,
  archiveTreeFromStore,
  createArchiveStructureRequest,
  getPathIds,
  isStructureLoaded,
  normalizeOutlinePath,
  withArchiveStructure,
} from './archiveOutline'

const base = '/projects/p/entries/e/archive'
const ref = '__INTERNAL__:../uploads/u/archive/e#/section'

function structure(kind: 'section' | 'list', pagination: unknown) {
  return {
    directive: 'plain',
    m_def_format: 'short',
    include_quantities: false,
    include_label_quantities: true,
    depth: kind === 'section' ? 2 : 1,
    pagination,
  }
}

/** Only ids and children, for readable assertions. */
function ids(items: ArchiveTreeItem[] | undefined): unknown {
  return items?.map((item) =>
    item.children ? {[item.id]: ids(item.children)} : item.id,
  )
}

function page(total: number, page = 1, pageSize = 20) {
  return {page, page_size: pageSize, total, order: 'asc'}
}

describe('paths', () => {
  it('normalizes route paths', () => {
    expect(normalizeOutlinePath(undefined)).toBe('')
    expect(normalizeOutlinePath('/data/items/1/')).toBe('data/items/1')
    expect(normalizeOutlinePath('run:0/system[1]')).toBe('run/0/system/1')
  })

  it('returns the ids on a path', () => {
    expect(getPathIds('')).toEqual([])
    expect(getPathIds('data/items/23')).toEqual([
      'data',
      'data/items',
      'data/items/23',
    ])
  })
})

describe('requests', () => {
  const content = {
    directive: 'plain',
    m_def_format: 'short',
    depth: 2,
    include_definition: 'both',
  }
  const mDef = {m_request: {directive: 'plain'}}

  it('adds the structure of the path to a content request', () => {
    const request = {
      archive: {
        m_request: {directive: 'plain', m_def_format: 'short', depth: 1},
        m_def: mDef,
        data: {
          m_request: {directive: 'plain', m_def_format: 'short', depth: 1},
          m_def: mDef,
          'items[23]': {m_request: content, m_def: mDef},
        },
      },
    } as unknown as EntryRequest
    expect(withArchiveStructure(request, 'data/items/23')).toEqual({
      archive: {
        m_request: structure('section', {page_size: 20}),
        m_def: mDef,
        data: {
          m_request: structure('section', {page_size: 20}),
          m_def: mDef,
          // the repeating subsection is listed at the page that contains
          // the path, its item keeps the content request
          items: {
            m_request: structure('list', {
              page_size: 20,
              page_containing: 23,
            }),
          },
          // it would inherit the exclusion of quantities from the path
          'items[23]': {
            m_request: {...content, include_quantities: true},
            m_def: mDef,
          },
        },
      },
    })
    // the request is not changed in place
    expect(request.archive).not.toHaveProperty('data.items')
  })

  it('keeps the content request of the root', () => {
    const request = {
      archive: {m_request: content, m_def: mDef},
    } as unknown as EntryRequest
    expect(withArchiveStructure(request, '')).toEqual(request)
  })

  it('creates the request of a single node', () => {
    // only repeating subsections are paged by the server
    const section = {m_request: structure('section', {page_size: 20})}
    const list = {m_request: structure('list', {page: 2, page_size: 20})}
    expect(createArchiveStructureRequest('', 2, 'section')).toEqual(section)
    expect(createArchiveStructureRequest('data/items', 2, 'list')).toEqual({
      data: {items: list},
    })
    expect(
      createArchiveStructureRequest('data/items/23', 2, 'section'),
    ).toEqual({data: {'items[23]': section}})
  })
})

/**
 * A store with a processed archive, from which the definitions come, and a
 * raw archive, from which the structure comes.
 */
function setup(
  raw: (processed: MSectionResponse) => MSectionResponse,
  extra: Record<string, unknown> = {},
) {
  const data = {
    title: 'secret',
    data: {
      name: 'root',
      single: {name: 'single'},
      items: [
        {name: 'item-0'},
        {name: 'item-1', leaves: [{name: 'leaf-0'}, {name: 'leaf-1'}]},
      ],
      empty: [],
      ...extra,
    },
    metadata: {entry_id: 'e'},
  }
  const processed = addDefinitions(structuredClone(data) as MSectionResponse)
  const archive = mockArchive({data: processed})
  archive.sourceArchive = raw(structuredClone(processed))
  return archive
}

const view = (
  archive: ReturnType<typeof setup>,
  path = '',
  pages = new Map<string, number>(),
  pageSize = 20,
) =>
  archiveTreeFromStore(archive, {
    path,
    pages,
    hrefBase: base,
    pageSize,
    // names, for readable assertions; labels are tested separately
    technicalView: true,
  })

describe('tree from the store', () => {
  it('lists the loaded structure', () => {
    const archive = setup((raw) => {
      // `data` was walked two levels deep: its children are walked, their
      // children are references
      const data = raw.data as MSectionResponse
      ;(data.items as MSectionResponse[])[1].leaves = ref
      // `metadata` was not walked
      raw.metadata = ref
      return raw
    })
    const root = view(archive)
    expect(root?.pagination).toEqual(page(2))
    expect(ids(root?.items)).toEqual([
      {
        data: [
          {'data/single': []},
          {'data/items': [{'data/items/0': []}, 'data/items/1']},
        ],
      },
      'metadata',
    ])
    const [data, metadata] = root?.items || []
    // quantities and empty repeating subsections are not listed
    expect(data.children?.map((item) => item.label)).toEqual([
      'single',
      'items',
    ])
    expect(data).toMatchObject({kind: 'section', href: `${base}/data`})
    // a section that is only referenced may or may not have subsections
    expect(metadata.kind).toBe('section')
    expect(metadata.isLeaf).toBeUndefined()
    expect(metadata.children).toBeUndefined()
    const [single, items] = data.children || []
    expect(single).toMatchObject({isLeaf: true, isEmpty: true})
    expect(items).toMatchObject({kind: 'list', href: ''})
    expect(items.children?.map((item) => item.isLeaf)).toEqual([true, false])
    // the list of the second item is only referenced: the item has
    // subsections, which are listed once its structure is loaded
    expect(items.children?.[1].children).toBeUndefined()
    expect(isStructureLoaded(archive, 'data/items/1', 'section', 1)).toBe(false)
    expect(isStructureLoaded(archive, 'data/items/0', 'section', 1)).toBe(true)
    expect(isStructureLoaded(archive, 'data', 'section', 1)).toBe(true)
  })

  it('lists a section only once its subsections were walked', () => {
    // `data` was walked one level deep: which of its subsections have
    // subsections of their own is not known
    const archive = setup((raw) => {
      const data = raw.data as MSectionResponse
      data.single = ref
      data.items = ref
      return raw
    })
    const data = view(archive)?.items[0]
    expect(data?.isLeaf).toBe(false)
    expect(data?.children).toBeUndefined()
    expect(isStructureLoaded(archive, 'data', 'section', 1)).toBe(false)

    // after its structure was loaded, the leaves are known
    archive.mergeSource({
      data: {single: {}, items: [{}, {leaves: ref}]},
    } as unknown as MSectionResponse)
    const loaded = view(archive)?.items[0]
    expect(loaded?.children?.map((item) => [item.label, item.isLeaf])).toEqual([
      ['single', true],
      ['items', false],
    ])
    expect(isStructureLoaded(archive, 'data', 'section', 1)).toBe(true)
  })

  it('lists subsections in the order of the definition', () => {
    // the keys of the store are in the order in which responses were merged
    const archive = setup((raw) => {
      const reversed = (value: MSectionResponse) =>
        Object.fromEntries(Object.entries(value).reverse()) as MSectionResponse
      raw.data = reversed(raw.data as MSectionResponse)
      return reversed(raw)
    })
    const root = view(archive)
    expect(root?.items.map((item) => item.label)).toEqual(['data', 'metadata'])
    expect(root?.items[0].children?.map((item) => item.label)).toEqual([
      'single',
      'items',
    ])
  })

  it('falls back to the shape of the values without definitions', () => {
    const archive = setup((raw) => {
      // as sent by the server: the definition is only named
      raw.m_def = 'some.package.Unknown@id' as never
      raw.metadata = ref
      return raw
    })
    const root = view(archive)
    // objects, arrays and references are subsections, strings are not
    expect(root?.items.map((item) => [item.id, item.kind])).toEqual([
      ['data', 'section'],
      ['metadata', 'section'],
    ])
    // below the root the definitions of the sections are known again
    expect(root?.items[0].children?.map((item) => item.label)).toEqual([
      'single',
      'items',
    ])
  })

  it('is empty until the root is loaded', () => {
    const archive = setup(() => ({}))
    expect(view(archive)).toBeUndefined()
  })

  it('shows the page of a paged list and knows what is loaded', () => {
    const archive = setup((raw) => {
      const data = raw.data as MSectionResponse
      // page 2 of 25 items is loaded
      const m_def = (data.items as MSectionResponse[])[1].m_def
      const items = Array(25).fill(null)
      for (let i = 20; i < 25; i++) items[i] = {m_def, name: `item-${i}`}
      items[23].leaves = ref
      data.items = items
      data.m_response = {
        subsection_lists: {items: {pagination: {page_size: 20, total: 25}}},
      }
      return raw
    })
    // the page that contains the path is shown
    const list = view(archive, 'data/items/23')?.items[0].children?.[1]
    expect(list?.pagination).toEqual(page(25, 2))
    expect(list?.children?.map((item) => [item.label, item.isLeaf])).toEqual([
      ['item-20', true],
      ['item-21', true],
      ['item-22', true],
      ['item-23', false],
      ['item-24', true],
    ])
    expect(isStructureLoaded(archive, 'data/items', 'list', 2)).toBe(true)

    // a page that is not loaded has no items
    const first = view(archive, '', new Map([['data/items', 1]]))?.items[0]
      .children?.[1]
    expect(first?.pagination).toEqual(page(25, 1))
    expect(first?.children).toEqual([])
    expect(isStructureLoaded(archive, 'data/items', 'list', 1)).toBe(false)
    expect(isStructureLoaded(archive, 'data', 'section', 1)).toBe(true)
    expect(isStructureLoaded(archive, 'metadata', 'section', 1)).toBe(true)
  })

  it('pages the subsections of a section in the browser', () => {
    const archive = setup(
      (raw) => raw,
      Object.fromEntries(Array.from({length: 25}, (_, i) => [`s_${i}`, {}])),
    )
    const data = view(archive, 'data/s_22', new Map(), 20)?.items[0]
    expect(data?.pagination).toEqual(page(27, 2))
    expect(data?.children?.map((item) => item.label)).toEqual([
      's_18',
      's_19',
      's_20',
      's_21',
      's_22',
      's_23',
      's_24',
    ])
    const chosen = view(archive, '', new Map([['data', 1]]), 20)?.items[0]
    expect(chosen?.pagination).toEqual(page(27, 1))
    expect(chosen?.children).toHaveLength(20)
  })

  it('shows a repeating subsection with one item as that item', () => {
    const archive = setup((raw) => raw, {
      items: [{name: 'item-0', leaves: [{name: 'leaf-0'}, {name: 'leaf-1'}]}],
    })
    const items = view(archive)?.items[0].children?.[1]
    // like in the section editor, the subsection leads to its only item
    expect(items).toMatchObject({
      id: 'data/items/0',
      kind: 'section',
      label: 'items',
      href: `${base}/data/items/0`,
      onlyItem: true,
      isLeaf: false,
    })
    // the subsections of the item are listed below it
    expect(ids(items?.children)).toEqual([
      {
        'data/items/0/leaves': [
          {'data/items/0/leaves/0': []},
          {'data/items/0/leaves/1': []},
        ],
      },
    ])
  })

  it('shows a list with one item that is not loaded as a list', () => {
    const archive = setup((raw) => {
      const data = raw.data as MSectionResponse
      data.items = [null] as never
      data.m_response = {
        subsection_lists: {items: {pagination: {page_size: 20, total: 1}}},
      }
      return raw
    })
    const items = view(archive)?.items[0].children?.[1]
    expect(items).toMatchObject({id: 'data/items', kind: 'list', children: []})
    expect(items?.onlyItem).toBeUndefined()
  })
})

describe('labels', () => {
  const labels = (items: ArchiveTreeItem[] | undefined) =>
    items?.map((item) => item.label)

  it('shows the labels of subsections unless in technical view', () => {
    const archive = setup((raw) => {
      const data = raw.data as MSectionResponse
      const definition = data.m_def as SectionDefinition
      definition.all_sub_sections!.single.label = 'The single one'
      return raw
    })
    const root = archiveTreeFromStore(archive, {
      path: '',
      pages: new Map(),
      hrefBase: base,
    })
    expect(labels(root?.items)).toEqual(['Data', 'Metadata'])
    const [single, items] = root?.items[0].children || []
    expect(single.label).toBe('The single one')
    expect(items.label).toBe('Items')
    // items of repeating subsections use the same identifying quantities as
    // the section editor
    expect(labels(items.children)).toEqual(['item-0', 'item-1'])

    const technical = view(archive)
    expect(labels(technical?.items)).toEqual(['data', 'metadata'])
    expect(labels(technical?.items[0].children)).toEqual(['single', 'items'])
  })

  it('shows the index of repeating subsection items without a label', () => {
    const archive = setup((raw) => {
      const items = (raw.data as MSectionResponse).items as MSectionResponse[]
      items.forEach((item) => delete item.name)
      return raw
    })
    const items = archiveTreeFromStore(archive, {
      path: '',
      pages: new Map(),
      hrefBase: base,
    })?.items[0].children?.find((item) => item.id === 'data/items')
    expect(items?.children?.map((item) => item.label)).toEqual(['0', '1'])
  })

  it('uses the configured label quantity for repeating subsection items', () => {
    const archive = setup((raw) => {
      const items = (raw.data as MSectionResponse).items as MSectionResponse[]
      items.forEach((item) => {
        const definition = item.m_def as SectionDefinition
        definition.more = {label_quantity: 'title'}
      })
      items[0].title = 'First sample'
      items[1].title = 'Second sample'
      return raw
    })

    const items = archiveTreeFromStore(archive, {
      path: '',
      pages: new Map(),
      hrefBase: base,
    })?.items[0].children?.find((item) => item.id === 'data/items')

    expect(items?.children?.map((item) => item.label)).toEqual([
      'First sample',
      'Second sample',
    ])
  })

  it('shows the page that contains the path with labels', () => {
    const archive = setup(
      (raw) => raw,
      Object.fromEntries(Array.from({length: 25}, (_, i) => [`s_${i}`, {}])),
    )
    const data = archiveTreeFromStore(archive, {
      path: 'data/s_22',
      pages: new Map(),
      hrefBase: base,
    })?.items[0]
    expect(data?.pagination).toEqual(page(27, 2))
    expect(data?.children?.map((item) => item.id)).toContain('data/s_22')
    expect(data?.children?.find((item) => item.id === 'data/s_22')?.label).toBe(
      'S 22',
    )
  })
})

describe('unsaved changes', () => {
  const listOf = (items: ArchiveTreeItem[] | undefined) =>
    items?.[0].children?.find((item) => item.id === 'data/items') as
      ArchiveTreeItem | undefined
  const onlyItemOf = (items: ArchiveTreeItem[] | undefined) =>
    (items?.[0].children as ArchiveTreeItem[] | undefined)?.find(
      (item) => item.onlyItem && item.id.startsWith('data/items/'),
    )

  it('shows added and removed items of repeating subsections', () => {
    const archive = setup((raw) => raw)
    const items = archive.getValue<MSectionResponse[]>('data/items') || []
    archive.submitElementChange(
      'data/items',
      'upsert',
      [...items, {name: 'item-2'}],
      2,
    )
    let list = listOf(view(archive, 'data/items/2', new Map(), 2)?.items)
    // the new item is on the second page of two items
    expect(list?.pagination).toMatchObject({page: 2, total: 3})
    expect(
      list?.children?.map((item) => [item.label, item.emphasized]),
    ).toEqual([['item-2', true]])
    // a new, empty item is a leaf
    expect(list?.children?.[0].isLeaf).toBe(true)

    const current = archive.getValue<MSectionResponse[]>('data/items') || []
    archive.submitElementChange(
      'data/items',
      'remove',
      current.filter((_, index) => index !== 0),
      0,
    )
    list = listOf(view(archive, '', new Map(), 2)?.items)
    expect(list?.pagination?.total).toBe(2)
    expect(list?.children?.map((item) => item.label)).toEqual([
      'item-1',
      'item-2',
    ])

    archive.undo()
    archive.undo()
    expect(listOf(view(archive)?.items)?.pagination?.total).toBe(2)
  })

  it('shows a list again when an item is added to its only item', () => {
    const archive = setup((raw) => raw, {items: [{name: 'item-0'}]})
    expect(onlyItemOf(view(archive)?.items)?.id).toBe('data/items/0')

    const items = archive.getValue<MSectionResponse[]>('data/items') || []
    archive.submitElementChange(
      'data/items',
      'upsert',
      [...items, {name: 'item-1'}],
      1,
    )
    const list = listOf(view(archive, 'data/items/1')?.items)
    expect(list?.kind).toBe('list')
    expect(
      list?.children?.map((item) => [item.label, item.emphasized]),
    ).toEqual([
      ['item-0', undefined],
      ['item-1', true],
    ])
  })

  it('shows added and removed subsections', () => {
    const archive = setup((raw) => raw)
    addDefinitions(archive.archive, {'data/other': {name: 'other'}})
    archive.submitElementChange('data/other', 'upsert', {name: 'other'})
    let data = view(archive, '', new Map(), 2)?.items[0]
    expect(data?.children?.map((item) => item.id)).toEqual([
      'data/single',
      'data/items',
    ])
    expect(data?.pagination).toMatchObject({page: 1, total: 3})
    data = view(archive, 'data/other', new Map(), 2)?.items[0]
    expect(data?.children?.map((item) => [item.id, item.emphasized])).toEqual([
      ['data/other', true],
    ])
    expect(data?.children?.[0].isLeaf).toBe(true)

    archive.submitElementChange('data/single', 'remove', undefined)
    data = view(archive, '', new Map(), 2)?.items[0]
    expect(data?.children?.map((item) => item.id)).toEqual([
      'data/items',
      'data/other',
    ])
  })

  it('hides a repeating subsection whose last item was removed', () => {
    const archive = setup((raw) => raw)
    const items = archive.getValue<MSectionResponse[]>('data/items') || []
    archive.submitElementChange('data/items', 'remove', [items[0]], 1)
    // the remaining item is shown in place of the list
    expect(onlyItemOf(view(archive)?.items)).toMatchObject({
      id: 'data/items/0',
      label: 'items',
    })

    archive.submitElementChange('data/items', 'remove', [], 0)
    const data = view(archive)?.items[0]
    expect(data?.children?.map((item) => item.label)).toEqual(['single'])
    expect(data?.isLeaf).toBe(false)

    // without its other subsection, the section has nothing to show
    archive.submitElementChange('data/single', 'remove', undefined)
    expect(view(archive)?.items[0]).toMatchObject({isLeaf: true, isEmpty: true})

    archive.undo()
    archive.undo()
    expect(onlyItemOf(view(archive)?.items)?.id).toBe('data/items/0')
  })

  it('shows saved changes until the raw archive is loaded again', () => {
    const archive = setup((raw) => raw)
    const items = archive.getValue<MSectionResponse[]>('data/items') || []
    archive.submitElementChange('data/items', 'remove', [items[0]], 1)
    archive.submitElementChange('data/other', 'upsert', {name: 'other'})
    addDefinitions(archive.archive, {'data/other': {name: 'other'}})

    // saved: the raw archive still has the removed item and lacks the new
    // section, the tree keeps showing the local values
    archive.clearChangeStack()
    let data = view(archive)?.items[0]
    expect(onlyItemOf([data as ArchiveTreeItem])?.id).toBe('data/items/0')
    expect(
      data?.children?.map((item) => [item.label, item.emphasized]),
    ).toEqual([
      ['single', undefined],
      ['items', undefined],
      ['other', undefined],
    ])

    // loaded again: the tree shows what the server has
    archive.dropStaleSource()
    const fresh = structuredClone(archive.archive) as MSectionResponse
    archive.mergeSource(fresh)
    data = view(archive)?.items[0]
    expect(data?.children?.map((item) => item.label)).toEqual([
      'single',
      'items',
      'other',
    ])
    expect(onlyItemOf([data as ArchiveTreeItem])?.id).toBe('data/items/0')
  })

  it('does not bring back sections that the server removed', () => {
    // the local value of `data` still has `single`, the raw archive was
    // loaded after the server removed it
    const archive = setup((raw) => {
      delete (raw.data as MSectionResponse).single
      return raw
    })
    expect(view(archive)?.items[0].children?.map((item) => item.label)).toEqual(
      ['items'],
    )

    // a local change lists `data` from its local value
    addDefinitions(archive.archive, {'data/other': {name: 'other'}})
    archive.submitElementChange('data/other', 'upsert', {name: 'other'})
    const data = view(archive)?.items[0]
    expect(data?.local).toBe(true)
    expect(data?.children?.map((item) => item.label)).toEqual([
      'items',
      'other',
    ])
  })

  it('ignores edited quantities', () => {
    const archive = setup((raw) => raw)
    const before = view(archive)
    archive.submitElementChange('data/items/1/name', 'upsert', 'renamed')
    expect(ids(view(archive)?.items)).toEqual(ids(before?.items))
  })
})
