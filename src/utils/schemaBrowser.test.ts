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
  getParentSchemaPath,
  getPathForDefinition,
  getPluginForPackage,
  getPluginNames,
  getPluginSchemaSummary,
  getSchemaPathRoot,
  getShortPackageLabels,
  getTreePage,
  isPluginRoot,
  paginateTreeItems,
  resolveDefinitionPath,
  resolveSchemaGroup,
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

  const METHOD = 'runschema/runschema.method/Method'
  const RUN = 'runschema/runschema.run/Run'

  const metainfo = new Metainfo({
    // Package definitions from a plugin carry the plugin that owns them.
    'runschema.method': {
      m_def: 'nomad.metainfo.metainfo.Package',
      name: 'runschema.method',
      section_definitions: [],
      plugin_package: 'runschema',
    },
    'runschema.run': {
      m_def: 'nomad.metainfo.metainfo.Package',
      name: 'runschema.run',
      section_definitions: [],
      plugin_package: 'runschema',
    },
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

  it('extracts package names and plugins', () => {
    expect(getPackageNameFromSection(method)).toBe('runschema.method')
    expect(getPluginNames(metainfo)).toEqual(['nomad', 'runschema'])
  })

  it('groups packages by their plugin, falling back to the package prefix', () => {
    const pluginMetainfo = new Metainfo({
      'simulations.schema_packages.atoms': {
        m_def: 'nomad.metainfo.metainfo.Package',
        name: 'simulations.schema_packages.atoms',
        section_definitions: [],
        plugin_package: 'nomad_simulations',
      },
      'metainfo/simulations.schema_packages.atoms/section_definitions/AtomsState':
        {
          m_def: sectionMDef,
          name: 'AtomsState',
          base_sections: [],
          quantities: [],
          sub_sections: [],
        },
      'metainfo/nomad.datamodel.data/section_definitions/EntryData': {
        m_def: sectionMDef,
        name: 'EntryData',
        base_sections: [],
        quantities: [],
        sub_sections: [],
      },
      'metainfo/nomad.datamodel.results/section_definitions/Results': {
        m_def: sectionMDef,
        name: 'Results',
        base_sections: [],
        quantities: [],
        sub_sections: [],
      },
    })

    expect(
      getPluginForPackage('simulations.schema_packages.atoms', pluginMetainfo),
    ).toBe('nomad_simulations')
    // Built-in packages have no plugin and share a single `nomad` root.
    expect(getPluginForPackage('nomad.datamodel.data', pluginMetainfo)).toBe(
      'nomad',
    )
    expect(buildRootTreeItems(pluginMetainfo).map((r) => r.id)).toEqual([
      'nomad',
      'nomad_simulations',
    ])
    expect(buildTreeChildren('nomad', pluginMetainfo).map((p) => p.id)).toEqual(
      ['nomad/nomad.datamodel.data', 'nomad/nomad.datamodel.results'],
    )
    expect(
      buildTreeChildren(
        'nomad_simulations/simulations.schema_packages.atoms',
        pluginMetainfo,
      ).map((s) => s.id),
    ).toEqual([
      'nomad_simulations/simulations.schema_packages.atoms/AtomsState',
    ])
    expect(
      resolveDefinitionPath(
        'nomad_simulations/simulations.schema_packages.atoms/AtomsState',
        pluginMetainfo,
      )?.definition.name,
    ).toBe('AtomsState')
  })

  describe('plugin schema summary', () => {
    const rawQuantity = (name: string) => ({
      m_def: quantityMDef,
      name,
      type: {type_kind: 'python', type_data: 'str'},
      shape: [],
    })

    const pluginMetainfo = new Metainfo({
      'sim.atoms': {
        m_def: 'nomad.metainfo.metainfo.Package',
        name: 'sim.atoms',
        section_definitions: [],
        plugin_package: 'sim',
      },
      'sim.model': {
        m_def: 'nomad.metainfo.metainfo.Package',
        name: 'sim.model',
        section_definitions: [],
        plugin_package: 'sim',
      },
      'metainfo/nomad.datamodel/section_definitions/EntryData': {
        m_def: sectionMDef,
        name: 'EntryData',
        base_sections: [],
        quantities: [],
        sub_sections: [],
      },
      'metainfo/nomad.datamodel/section_definitions/ArchiveSection': {
        m_def: sectionMDef,
        name: 'ArchiveSection',
        base_sections: [],
        quantities: [],
        sub_sections: [],
      },
      'metainfo/sim.atoms/section_definitions/Atoms': {
        m_def: sectionMDef,
        name: 'Atoms',
        base_sections: [
          'metainfo/nomad.datamodel/section_definitions/ArchiveSection',
        ],
        quantities: [rawQuantity('positions'), rawQuantity('labels')],
        sub_sections: [],
      },
      'metainfo/sim.model/section_definitions/Simulation': {
        m_def: sectionMDef,
        name: 'Simulation',
        base_sections: [
          'metainfo/nomad.datamodel/section_definitions/EntryData',
        ],
        quantities: [rawQuantity('program')],
        sub_sections: [
          {
            m_def: subSectionMDef,
            name: 'atoms',
            repeats: false,
            sub_section: 'metainfo/sim.atoms/section_definitions/Atoms',
          },
        ],
      },
    })

    it('tells installed plugins apart from package-prefix groups', () => {
      expect(isPluginRoot('sim', pluginMetainfo)).toBe(true)
      expect(isPluginRoot('nomad', pluginMetainfo)).toBe(false)
      expect(isPluginRoot('missing', pluginMetainfo)).toBe(false)
    })

    it('summarizes packages, sections, and quantities', () => {
      expect(getPluginSchemaSummary('sim', pluginMetainfo)).toEqual({
        packageCount: 2,
        sectionCount: 2,
        quantityCount: 3,
      })
    })

    it('returns an empty summary for an unknown plugin', () => {
      expect(getPluginSchemaSummary('missing', pluginMetainfo)).toEqual({
        packageCount: 0,
        sectionCount: 0,
        quantityCount: 0,
      })
    })
  })

  it('resolves plugin and package group paths', () => {
    expect(resolveSchemaGroup('runschema', metainfo)).toEqual({
      kind: 'plugin',
      pluginName: 'runschema',
    })
    expect(resolveSchemaGroup('runschema/runschema.method', metainfo)).toEqual({
      kind: 'package',
      pluginName: 'runschema',
      packageName: 'runschema.method',
    })
    expect(resolveSchemaGroup('missing', metainfo)).toBeNull()
    expect(resolveSchemaGroup('nomad/runschema.method', metainfo)).toBeNull()
    expect(resolveSchemaGroup(METHOD, metainfo)).toBeNull()
    expect(resolveSchemaGroup(undefined, metainfo)).toBeNull()
  })

  it('builds a search index filtered by source', () => {
    const all = buildSearchIndex(metainfo)
    expect(all.some((o) => o.name === 'Method' && o.kind === 'SECTION')).toBe(
      true,
    )
    expect(all.some((o) => o.path === METHOD)).toBe(true)
    expect(all.some((o) => o.name === 'type' && o.kind === 'QUANTITY')).toBe(
      true,
    )

    const filtered = buildSearchIndex(metainfo, 'runschema')
    expect(filtered.every((o) => o.secondary.startsWith('runschema'))).toBe(
      true,
    )
    expect(filtered.some((o) => o.name === 'EntryData')).toBe(false)
  })

  it('resolves section, subsection, and quantity paths by plugin and package', () => {
    const section = resolveDefinitionPath(METHOD, metainfo)
    expect(section?.definition.name).toBe('Method')

    const sub = resolveDefinitionPath(`${METHOD}/dft`, metainfo)
    expect(sub?.definition.name).toBe('dft')

    const quantity = resolveDefinitionPath(`${METHOD}/q/type`, metainfo)
    expect(quantity?.definition.name).toBe('type')

    // Sections only resolve within their own package.
    expect(
      resolveDefinitionPath('runschema/runschema.run/Method', metainfo),
    ).toBeNull()
    expect(
      resolveDefinitionPath('runschema/runschema.method', metainfo),
    ).toBeNull()
  })

  it('builds tree roots as plugins with packages and sections underneath', () => {
    const roots = buildRootTreeItems(metainfo)
    expect(roots.map((r) => r.id)).toEqual(['nomad', 'runschema'])
    expect(roots.every((r) => r.emphasized)).toBe(true)

    const runschemaOnly = buildRootTreeItems(metainfo, 'runschema')
    expect(runschemaOnly.map((r) => r.id)).toEqual(['runschema'])

    const packages = buildTreeChildren('runschema', metainfo)
    expect(packages.map((p) => [p.id, p.label])).toEqual([
      ['runschema/runschema.method', 'method'],
      ['runschema/runschema.run', 'run'],
    ])
    expect(packages.map((p) => [p.chip, p.chipTooltip])).toEqual([
      ['package', 'runschema.method'],
      ['package', 'runschema.run'],
    ])

    const sections = buildTreeChildren('runschema/runschema.method', metainfo)
    expect(sections.map((s) => s.label)).toEqual(['DFT', 'Method'])

    const children = buildTreeChildren(METHOD, metainfo)
    expect(children).toEqual([
      expect.objectContaining({
        id: `${METHOD}/dft`,
        label: 'dft',
      }),
      expect.objectContaining({
        id: `${METHOD}/gw`,
        label: 'gw',
        chip: 'repeats',
      }),
    ])
  })

  it('shortens package names to their shortest unique ending', () => {
    const labels = getShortPackageLabels([
      'pynxtools.nomad.schema',
      'pynxtools.nomad.schema_packages.dataconverter',
      'eln.schema_packages.elabftw.schema',
      'eln.schema_packages.openbis.schema',
      'schema',
      'bigpkg',
    ])
    expect(Object.fromEntries(labels)).toEqual({
      'pynxtools.nomad.schema': 'nomad.schema',
      'pynxtools.nomad.schema_packages.dataconverter': 'dataconverter',
      'eln.schema_packages.elabftw.schema': 'elabftw.schema',
      'eln.schema_packages.openbis.schema': 'openbis.schema',
      schema: 'schema',
      bigpkg: 'bigpkg',
    })
  })

  it('marks tree items without subsections as empty', () => {
    // Nodes stay 'Directory' even when empty, mirroring the file browser's
    // empty-folder handling, so the tree still renders a (disabled) toggle.
    const roots = buildRootTreeItems(metainfo)
    const nomadRoot = roots.find((r) => r.id === 'nomad')
    expect(nomadRoot).toEqual(expect.objectContaining({m_is: 'Directory'}))
    expect(nomadRoot).not.toHaveProperty('isEmpty')

    const packages = buildTreeChildren('runschema', metainfo)
    expect(packages.every((p) => !('isEmpty' in p))).toBe(true)

    const methodSections = buildTreeChildren(
      'runschema/runschema.method',
      metainfo,
    )
    const methodSection = methodSections.find((s) => s.id === METHOD)
    expect(methodSection).toEqual(expect.objectContaining({m_is: 'Directory'}))
    expect(methodSection).not.toHaveProperty('isEmpty')
    expect(
      buildTreeChildren('runschema/runschema.run', metainfo).find(
        (s) => s.id === RUN,
      ),
    ).toEqual(expect.objectContaining({m_is: 'Directory', isEmpty: true}))

    const methodChildren = buildTreeChildren(METHOD, metainfo)
    expect(methodChildren.find((s) => s.id === `${METHOD}/dft`)).toEqual(
      expect.objectContaining({m_is: 'Directory', isEmpty: true}),
    )

    expect(buildRootTreeItems(metainfo, 'nomad.other')).toEqual([])
  })

  it('filters tree roots by plugin or package source', () => {
    expect(
      buildRootTreeItems(metainfo, 'runschema.run').map((r) => r.id),
    ).toEqual(['runschema'])
    expect(
      buildTreeChildren('runschema', metainfo, 'runschema.run').map(
        (p) => p.id,
      ),
    ).toEqual(['runschema/runschema.run'])
  })

  it('builds href paths for definitions using plugins and packages', () => {
    expect(getPathForDefinition(method, undefined, metainfo)).toBe(METHOD)
    expect(getPathForDefinition(method.sub_sections[0], METHOD, metainfo)).toBe(
      `${METHOD}/dft`,
    )
    expect(getPathForDefinition(method.quantities[0], METHOD, metainfo)).toBe(
      `${METHOD}/q/type`,
    )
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
    expect(getParentSchemaPath(`${METHOD}/dft`)).toBe(METHOD)
    expect(getParentSchemaPath(`${METHOD}/q/type`)).toBe(METHOD)
    expect(getParentSchemaPath(`${METHOD}/ss/dft`)).toBe(METHOD)
    expect(getParentSchemaPath(METHOD)).toBe('runschema/runschema.method')
    expect(getParentSchemaPath('runschema/runschema.method')).toBe('runschema')
  })

  it('has no parent above a plugin root', () => {
    expect(getParentSchemaPath('runschema')).toBeNull()
    expect(getParentSchemaPath('')).toBeNull()
    expect(getParentSchemaPath(undefined)).toBeNull()
  })

  it('computes expanded ids for a deep path ending on a childless node', () => {
    expect(getExpandedIdsForPath(`${METHOD}/dft`, metainfo)).toEqual([
      'runschema',
      'runschema/runschema.method',
      METHOD,
    ])
  })

  it('also expands the selected node itself when it has its own children', () => {
    expect(getExpandedIdsForPath(METHOD, metainfo)).toEqual([
      'runschema',
      'runschema/runschema.method',
      METHOD,
    ])
  })

  it('does not expand a leaf with no children of its own', () => {
    expect(getExpandedIdsForPath(RUN, metainfo)).toEqual([
      'runschema',
      'runschema/runschema.run',
    ])
  })

  it('expands plugin and package roots that have children when selected', () => {
    expect(getExpandedIdsForPath('runschema', metainfo)).toEqual(['runschema'])
    expect(
      getExpandedIdsForPath('runschema/runschema.method', metainfo),
    ).toEqual(['runschema', 'runschema/runschema.method'])
  })

  it('returns the plugin root for a schema path', () => {
    expect(getSchemaPathRoot(`${METHOD}/dft`)).toBe('runschema')
    expect(getSchemaPathRoot(undefined)).toBeUndefined()
  })

  it('opens a plugin overview route instead of collapsing it', () => {
    expect(
      syncExpandedIdsForPath(
        ['nomad', 'runschema', METHOD],
        'runschema',
        metainfo,
      ),
    ).toEqual(['nomad', 'runschema', METHOD])
  })

  it('opens the selected section without closing other expanded branches', () => {
    expect(syncExpandedIdsForPath(['nomad', METHOD], METHOD, metainfo)).toEqual(
      ['nomad', METHOD, 'runschema', 'runschema/runschema.method'],
    )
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
      const items = buildTreeChildren('pkg/pkg.schema', instantiableMetainfo)
      expect(items.find((i) => i.label === 'Sample')).toEqual(
        expect.objectContaining({instantiable: true}),
      )
      expect(items.find((i) => i.label === 'Zebra')).toEqual(
        expect.objectContaining({instantiable: true}),
      )
    })

    it('does not mark unrelated sections as instantiable', () => {
      const items = buildTreeChildren('pkg/pkg.schema', instantiableMetainfo)
      expect(items.find((i) => i.label === 'Analysis')).not.toHaveProperty(
        'instantiable',
      )
    })

    it('does not mark a schema-disabled EntryData subclass as instantiable', () => {
      const items = buildTreeChildren('pkg/pkg.schema', instantiableMetainfo)
      expect(items.find((i) => i.label === 'Disabled')).not.toHaveProperty(
        'instantiable',
      )
    })

    it('sorts instantiable sections before others, alphabetically within each group', () => {
      const items = buildTreeChildren('pkg/pkg.schema', instantiableMetainfo)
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
