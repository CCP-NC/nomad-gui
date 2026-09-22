import {FileTreeItem} from '../components/page/FilesTreeContext'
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
import {
  buildRootTreeItems,
  buildSearchIndex,
  buildTreeChildren,
  getExpandedIdsForPath,
  getPackageNameFromSection,
  getPackagePrefixStats,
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

  it('marks tree items without subsections as empty', () => {
    // Nodes stay 'Directory' even when empty, mirroring the file browser's
    // empty-folder handling, so the tree still renders a (disabled) toggle.
    const roots = buildRootTreeItems(metainfo)
    const nomadRoot = roots.find((r) => r.id === 'nomad')
    expect(nomadRoot).toEqual(expect.objectContaining({m_is: 'Directory'}))
    expect(nomadRoot).not.toHaveProperty('isEmpty')

    const sections = buildTreeChildren('runschema', metainfo)
    const methodSection = sections.find((s) => s.id === 'runschema/Method')
    expect(methodSection).toEqual(expect.objectContaining({m_is: 'Directory'}))
    expect(methodSection).not.toHaveProperty('isEmpty')
    expect(sections.find((s) => s.id === 'runschema/Run')).toEqual(
      expect.objectContaining({m_is: 'Directory', isEmpty: true}),
    )

    const methodChildren = buildTreeChildren('runschema/Method', metainfo)
    expect(methodChildren.find((s) => s.id === 'runschema/Method/dft')).toEqual(
      expect.objectContaining({m_is: 'Directory', isEmpty: true}),
    )

    // A prefix filtered down to zero matching sections (e.g. an unmatched
    // source query) is itself empty, not just its sections.
    const emptyRoots = buildRootTreeItems(metainfo, 'nomad.other')
    expect(emptyRoots).toEqual([
      expect.objectContaining({id: 'nomad', m_is: 'Directory', isEmpty: true}),
    ])
  })

  it('computes stats for a package prefix across its real packages', () => {
    // 'runschema' groups two real packages (runschema.method, runschema.run)
    // and three distinct sections (Method, DFT, Run) with 3 quantities total.
    expect(getPackagePrefixStats('runschema', metainfo)).toEqual({
      subPackageCount: 2,
      sectionCount: 3,
      quantityCount: 3,
    })

    expect(getPackagePrefixStats('nomad', metainfo)).toEqual({
      subPackageCount: 1,
      sectionCount: 1,
      quantityCount: 0,
    })

    expect(getPackagePrefixStats('missing', metainfo)).toEqual({
      subPackageCount: 0,
      sectionCount: 0,
      quantityCount: 0,
    })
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

  it('does not guess a path for a section with no indexed package', () => {
    // Mirrors `ArchiveSection`: a fully resolved section (real data, not a
    // fallback placeholder) whose `m_def` is a plain qualified name with no
    // curated package/aliases, so it never appears in `collectPackagedSections`.
    const archiveSection = makeSection(
      'ArchiveSection',
      'nomad.datamodel.data',
      {
        m_def:
          'nomad.datamodel.data.ArchiveSection@a4fc26727b8b3b1711ff8cea9896ac1910987509',
      },
    )
    expect(getPathForDefinition(archiveSection, undefined, metainfo)).toBeNull()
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

  it('computes expanded ids for a deep path ending on a childless node', () => {
    expect(getExpandedIdsForPath('runschema/Method/dft', metainfo)).toEqual([
      'runschema',
      'runschema/Method',
    ])
  })

  it('also expands the selected node itself when it has its own children', () => {
    expect(getExpandedIdsForPath('runschema/Method', metainfo)).toEqual([
      'runschema',
      'runschema/Method',
    ])
  })

  it('does not expand a leaf with no children of its own', () => {
    expect(getExpandedIdsForPath('runschema/Run', metainfo)).toEqual([
      'runschema',
    ])
  })

  it('expands a package root that has sections when its overview is selected', () => {
    expect(getExpandedIdsForPath('runschema', metainfo)).toEqual(['runschema'])
  })

  it('returns the package root for a schema path', () => {
    expect(getSchemaPathRoot('runschema/Method/dft')).toBe('runschema')
    expect(getSchemaPathRoot(undefined)).toBeUndefined()
  })

  it('opens a package overview route instead of collapsing it', () => {
    expect(
      syncExpandedIdsForPath(
        ['nomad', 'runschema', 'runschema/Method'],
        'runschema',
        metainfo,
      ),
    ).toEqual(['nomad', 'runschema', 'runschema/Method'])
  })

  it('opens the selected section without closing other expanded branches', () => {
    expect(
      syncExpandedIdsForPath(
        ['nomad', 'runschema/Method'],
        'runschema/Method',
        metainfo,
      ),
    ).toEqual(['nomad', 'runschema/Method', 'runschema'])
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
      expect(pageItems.map((i) => i.id)).toEqual(
        items.slice(0, 20).map((i) => i.id),
      )
      expect(pagination).toEqual({
        page: 1,
        page_size: 20,
        total: 45,
        order: 'asc',
      })
    })

    it('windows a middle page', () => {
      const {pageItems, pagination} = paginateTreeItems(items, 2, 20)
      expect(pageItems.map((i) => i.id)).toEqual(
        items.slice(20, 40).map((i) => i.id),
      )
      expect(pagination.page).toBe(2)
    })

    it('windows a trailing partial page', () => {
      const {pageItems, pagination} = paginateTreeItems(items, 3, 20)
      expect(pageItems.map((i) => i.id)).toEqual(
        items.slice(40, 45).map((i) => i.id),
      )
      expect(pagination.total).toBe(45)
    })

    it('clamps a page below 1 to page 1', () => {
      const {pageItems, pagination} = paginateTreeItems(items, 0, 20)
      expect(pagination.page).toBe(1)
      expect(pageItems.map((i) => i.id)).toEqual(
        items.slice(0, 20).map((i) => i.id),
      )
    })

    it('handles an empty items array', () => {
      const {pageItems, pagination} = paginateTreeItems([], 1, 20)
      expect(pageItems).toEqual([])
      expect(pagination).toEqual({
        page: 1,
        page_size: 20,
        total: 0,
        order: 'asc',
      })
    })
  })

  describe('instantiable schemas', () => {
    const instantiableMetainfo = new Metainfo({
      'metainfo/nomad.datamodel/section_definitions/EntryData': {
        m_def: sectionMDef,
        name: 'EntryData',
        base_sections: [],
        quantities: [],
        sub_sections: [],
      },
      'metainfo/pkg.schema/section_definitions/Sample': {
        m_def: sectionMDef,
        name: 'Sample',
        base_sections: [
          'metainfo/nomad.datamodel/section_definitions/EntryData',
        ],
        quantities: [],
        sub_sections: [],
      },
      'metainfo/pkg.schema/section_definitions/Zebra': {
        m_def: sectionMDef,
        name: 'Zebra',
        base_sections: [
          'metainfo/nomad.datamodel/section_definitions/EntryData',
        ],
        quantities: [],
        sub_sections: [],
      },
      'metainfo/pkg.schema/section_definitions/Analysis': {
        m_def: sectionMDef,
        name: 'Analysis',
        base_sections: [],
        quantities: [],
        sub_sections: [],
      },
      'metainfo/pkg.schema/section_definitions/Disabled': {
        m_def: sectionMDef,
        name: 'Disabled',
        m_annotations: {schema: [{enabled: false}]},
        base_sections: [
          'metainfo/nomad.datamodel/section_definitions/EntryData',
        ],
        quantities: [],
        sub_sections: [],
      },
    })

    it('marks sections inheriting EntryData as instantiable', () => {
      const items = buildTreeChildren('pkg', instantiableMetainfo)
      expect(items.find((i) => i.label === 'Sample')).toEqual(
        expect.objectContaining({instantiable: true}),
      )
      expect(items.find((i) => i.label === 'Zebra')).toEqual(
        expect.objectContaining({instantiable: true}),
      )
    })

    it('does not mark unrelated sections as instantiable', () => {
      const items = buildTreeChildren('pkg', instantiableMetainfo)
      expect(items.find((i) => i.label === 'Analysis')).not.toHaveProperty(
        'instantiable',
      )
    })

    it('does not mark a schema-disabled EntryData subclass as instantiable', () => {
      const items = buildTreeChildren('pkg', instantiableMetainfo)
      expect(items.find((i) => i.label === 'Disabled')).not.toHaveProperty(
        'instantiable',
      )
    })

    it('sorts instantiable sections before others, alphabetically within each group', () => {
      const items = buildTreeChildren('pkg', instantiableMetainfo)
      expect(items.map((i) => i.label)).toEqual([
        'Sample',
        'Zebra',
        'Analysis',
        'Disabled',
      ])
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
