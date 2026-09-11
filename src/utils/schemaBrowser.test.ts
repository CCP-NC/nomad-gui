import {
  Metainfo,
  Quantity,
  Section,
  SubSection,
  clearFetchedMetainfoCache,
  globalMetainfo,
  quantityMDef,
  sectionMDef,
  subSectionMDef,
} from './metainfo'
import {FileTreeItem} from '../components/page/FilesTreeContext'
import {
  buildRootTreeItems,
  buildSearchIndex,
  buildTreeChildren,
  getExpandedIdsForPath,
  getPackageNameFromSection,
  getPackagePrefixes,
  getParentSchemaPath,
  getPathForDefinition,
  getSchemaPathRoot,
  getTreePage,
  paginateTreeItems,
  resolveDefinitionPath,
  syncExpandedIdsForPath,
} from './schemaBrowser'
import {JSONObject} from './types'

function makeItem(id: string): FileTreeItem {
  return {id, label: id, m_is: 'File', href: ''}
}

function makeSection(
  name: string,
  packageName: string,
  extras: Partial<Section> = {},
): Section {
  const m_def = `metainfo/${packageName}/section_definitions/${name}`
  return {
    m_raw: {name, m_def: sectionMDef} as never,
    m_resolved: true,
    m_def,
    name,
    base_sections: [],
    quantities: [],
    sub_sections: [],
    all_base_sections: [],
    all_quantities: {},
    all_sub_sections: {},
    all_properties: {},
    ...extras,
  }
}

function makeQuantity(name: string, typeData = 'str'): Quantity {
  return {
    m_def: quantityMDef,
    name,
    type: {type_kind: 'python', type_data: typeData},
    shape: [],
  } as Quantity
}

function makeSubSection(
  name: string,
  section: Section,
  repeats = false,
): SubSection {
  return {
    m_def: subSectionMDef,
    name,
    repeats,
    sub_section: section,
  } as SubSection
}

describe('schemaBrowser', () => {
  const dft = makeSection('DFT', 'runschema.method')
  const method = makeSection('Method', 'runschema.method', {
    quantities: [makeQuantity('type'), makeQuantity('relativity_method')],
    sub_sections: [makeSubSection('dft', dft), makeSubSection('gw', dft, true)],
  })
  method.all_quantities = Object.fromEntries(
    method.quantities.map((q) => [q.name, q]),
  )
  method.all_sub_sections = Object.fromEntries(
    method.sub_sections.map((ss) => [ss.name, ss]),
  )

  const quantityDefs = [
    {
      m_def: quantityMDef,
      name: 'type',
      type: {type_kind: 'python', type_data: 'str'},
      shape: [],
    },
    {
      m_def: quantityMDef,
      name: 'relativity_method',
      type: {type_kind: 'python', type_data: 'str'},
      shape: [],
    },
  ]

  const metainfo = new Metainfo({
    'metainfo/runschema.method/section_definitions/Method': {
      m_def: sectionMDef,
      name: 'Method',
      base_sections: [],
      quantities: quantityDefs,
      sub_sections: [
        {
          m_def: subSectionMDef,
          name: 'dft',
          repeats: false,
          sub_section: 'metainfo/runschema.method/section_definitions/DFT',
        },
        {
          m_def: subSectionMDef,
          name: 'gw',
          repeats: true,
          sub_section: 'metainfo/runschema.method/section_definitions/DFT',
        },
      ],
    },
    'metainfo/runschema.method/section_definitions/DFT': {
      m_def: sectionMDef,
      name: 'DFT',
      base_sections: [],
      quantities: [],
      sub_sections: [],
    },
    'metainfo/runschema.run/section_definitions/Run': {
      m_def: sectionMDef,
      name: 'Run',
      base_sections: [],
      quantities: [
        {
          m_def: quantityMDef,
          name: 'program_name',
          type: {type_kind: 'python', type_data: 'str'},
          shape: [],
        },
      ],
      sub_sections: [],
    },
    'metainfo/nomad.datamodel/section_definitions/EntryData': {
      m_def: sectionMDef,
      name: 'EntryData',
      base_sections: [],
      quantities: [],
      sub_sections: [],
    },
  })

  it('extracts package names and prefixes', () => {
    expect(getPackageNameFromSection(method)).toBe('runschema.method')
    expect(getPackagePrefixes(metainfo)).toEqual(['nomad', 'runschema'])
  })

  it('builds a search index filtered by source', () => {
    const all = buildSearchIndex(metainfo)
    expect(all.some((o) => o.name === 'Method' && o.kind === 'SECTION')).toBe(
      true,
    )
    expect(all.some((o) => o.path === 'runschema/Method')).toBe(true)
    expect(all.some((o) => o.name === 'type' && o.kind === 'QUANTITY')).toBe(
      true,
    )

    const filtered = buildSearchIndex(metainfo, 'runschema')
    expect(filtered.every((o) => o.secondary.startsWith('runschema'))).toBe(
      true,
    )
    expect(filtered.some((o) => o.name === 'EntryData')).toBe(false)
  })

  it('resolves section, subsection, and quantity paths by prefix', () => {
    const section = resolveDefinitionPath('runschema/Method', metainfo)
    expect(section?.definition.name).toBe('Method')

    const sub = resolveDefinitionPath('runschema/Method/dft', metainfo)
    expect(sub?.definition.name).toBe('dft')

    const quantity = resolveDefinitionPath('runschema/Method/q/type', metainfo)
    expect(quantity?.definition.name).toBe('type')
  })

  it('builds tree roots as package prefixes with sections underneath', () => {
    const roots = buildRootTreeItems(metainfo)
    expect(roots.map((r) => r.id)).toEqual(['nomad', 'runschema'])
    expect(roots.every((r) => r.emphasized)).toBe(true)

    const runschemaOnly = buildRootTreeItems(metainfo, 'runschema')
    expect(runschemaOnly.map((r) => r.id)).toEqual(['runschema'])

    const sections = buildTreeChildren('runschema', metainfo)
    expect(sections.map((s) => s.label).sort()).toEqual([
      'DFT',
      'Method',
      'Run',
    ])

    const children = buildTreeChildren('runschema/Method', metainfo)
    expect(children).toEqual([
      expect.objectContaining({
        id: 'runschema/Method/dft',
        label: 'dft',
      }),
      expect.objectContaining({
        id: 'runschema/Method/gw',
        label: 'gw',
        chip: 'repeats',
      }),
    ])
  })

  it('builds href paths for definitions using prefixes', () => {
    expect(getPathForDefinition(method, undefined, metainfo)).toBe(
      'runschema/Method',
    )
    expect(
      getPathForDefinition(
        method.sub_sections[0],
        'runschema/Method',
        metainfo,
      ),
    ).toBe('runschema/Method/dft')
    expect(
      getPathForDefinition(method.quantities[0], 'runschema/Method', metainfo),
    ).toBe('runschema/Method/q/type')
  })

  it('walks up a schema path', () => {
    expect(getParentSchemaPath('runschema/Method/dft')).toBe('runschema/Method')
    expect(getParentSchemaPath('runschema/Method/q/type')).toBe(
      'runschema/Method',
    )
    expect(getParentSchemaPath('runschema/Method/ss/dft')).toBe(
      'runschema/Method',
    )
    expect(getParentSchemaPath('runschema/Method')).toBe('runschema')
  })

  it('has no parent above a package root', () => {
    expect(getParentSchemaPath('runschema')).toBeNull()
    expect(getParentSchemaPath('')).toBeNull()
    expect(getParentSchemaPath(undefined)).toBeNull()
  })

  it('computes expanded ids for a deep path', () => {
    expect(getExpandedIdsForPath('runschema/Method/dft')).toEqual([
      'runschema',
      'runschema/Method',
    ])
  })

  it('does not expand a package root when its overview is selected', () => {
    expect(getExpandedIdsForPath('runschema')).toEqual([])
  })

  it('returns the package root for a schema path', () => {
    expect(getSchemaPathRoot('runschema/Method/dft')).toBe('runschema')
    expect(getSchemaPathRoot(undefined)).toBeUndefined()
  })

  it('collapses a package when its overview route is selected', () => {
    expect(
      syncExpandedIdsForPath(
        ['nomad', 'runschema', 'runschema/Method'],
        'runschema',
      ),
    ).toEqual(['nomad'])
  })

  describe('getTreePage', () => {
    const items = Array.from({length: 45}, (_, i) => makeItem(`item${i}`))

    it('returns page 1 when id is missing', () => {
      expect(getTreePage(items, undefined, 20)).toBe(1)
    })

    it('returns page 1 when id is not found', () => {
      expect(getTreePage(items, 'missing', 20)).toBe(1)
    })

    it('returns the page containing the first item', () => {
      expect(getTreePage(items, 'item0', 20)).toBe(1)
    })

    it('returns the page containing the last item of a page', () => {
      expect(getTreePage(items, 'item19', 20)).toBe(1)
    })

    it('returns the next page for the first item after a boundary', () => {
      expect(getTreePage(items, 'item20', 20)).toBe(2)
    })

    it('returns the last page for the trailing item', () => {
      expect(getTreePage(items, 'item44', 20)).toBe(3)
    })
  })

  describe('paginateTreeItems', () => {
    const items = Array.from({length: 45}, (_, i) => makeItem(`item${i}`))

    it('windows the first page and reports pagination metadata', () => {
      const {pageItems, pagination} = paginateTreeItems(items, 1, 20)
      expect(pageItems.map((i) => i.id)).toEqual(items.slice(0, 20).map((i) => i.id))
      expect(pagination).toEqual({page: 1, page_size: 20, total: 45, order: 'asc'})
    })

    it('windows a middle page', () => {
      const {pageItems, pagination} = paginateTreeItems(items, 2, 20)
      expect(pageItems.map((i) => i.id)).toEqual(items.slice(20, 40).map((i) => i.id))
      expect(pagination.page).toBe(2)
    })

    it('windows a trailing partial page', () => {
      const {pageItems, pagination} = paginateTreeItems(items, 3, 20)
      expect(pageItems.map((i) => i.id)).toEqual(items.slice(40, 45).map((i) => i.id))
      expect(pagination.total).toBe(45)
    })

    it('clamps a page below 1 to page 1', () => {
      const {pageItems, pagination} = paginateTreeItems(items, 0, 20)
      expect(pagination.page).toBe(1)
      expect(pageItems.map((i) => i.id)).toEqual(items.slice(0, 20).map((i) => i.id))
    })

    it('handles an empty items array', () => {
      const {pageItems, pagination} = paginateTreeItems([], 1, 20)
      expect(pageItems).toEqual([])
      expect(pagination).toEqual({page: 1, page_size: 20, total: 0, order: 'asc'})
    })
  })

  it('refreshes cached tree data when global metainfo changes', () => {
    const previousData = globalMetainfo.data
    const initialDefinition = {
      m_def: sectionMDef,
      name: 'InitialSection',
      quantities: [],
      sub_sections: [],
      base_sections: [],
    }
    const updatedDefinition = {
      m_def: sectionMDef,
      name: 'UpdatedSection',
      quantities: [],
      sub_sections: [],
      base_sections: [],
    }

    try {
      globalMetainfo.data = {
        'metainfo/initial.schema/section_definitions/InitialSection':
          initialDefinition,
      } as JSONObject
      clearFetchedMetainfoCache()
      expect(buildRootTreeItems(globalMetainfo).map((item) => item.id)).toEqual(
        ['initial'],
      )

      globalMetainfo.data = {
        ...globalMetainfo.data,
        'metainfo/updated.schema/section_definitions/UpdatedSection':
          updatedDefinition,
      } as JSONObject
      clearFetchedMetainfoCache()

      expect(buildRootTreeItems(globalMetainfo).map((item) => item.id)).toEqual(
        ['initial', 'updated'],
      )
    } finally {
      globalMetainfo.data = previousData
      clearFetchedMetainfoCache()
    }
  })
})
