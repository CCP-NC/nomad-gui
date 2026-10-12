import {vi} from 'vitest'

import {MSectionResponse} from '../models/graphResponseModels'
import {
  Metainfo,
  Quantity,
  Section,
  SubSection,
  addFetchedMetainfoToGlobalCache,
  buildLatestAliases,
  cacheMetainfoScope,
  clearCachedMetainfoScopes,
  clearFetchedMetainfoCache,
  collectSections,
  compareEntrySchemaCategoryIds,
  createMetainfoForResponse,
  fillSection,
  getActiveMetainfo,
  getEntrySchemaCategory,
  getEntrySchemaSections,
  getInheritingSections,
  getQuantityDefinitionReference,
  getSchemaLabel,
  getSectionDefinition,
  getSectionLabel,
  globalMetainfo,
  isUsableSectionDefinition,
  quantityMDef,
  removeInternalRefs,
  resolveAllMDefs,
  resolveGraphResponseMDefs,
  sectionMDef,
  subSectionMDef,
} from './metainfo'
import {JSONObject} from './types'

function setGlobalMetainfoData(data: JSONObject) {
  globalMetainfo.data = data
  globalMetainfo.resolvedSections = {}
  globalMetainfo.resolvedCategories = {}
  globalMetainfo.aliasIndex = undefined
  globalMetainfo.latestAliases = buildLatestAliases(data)
  clearCachedMetainfoScopes()
  // Also drops the record of definition ids the backend reported as not found, which
  // would otherwise suppress fetches in later tests.
  clearFetchedMetainfoCache()
}

describe('resolveSectionDef', () => {
  it('keeps quantity m_def generic and derives its declaration reference', () => {
    const definitionPath =
      'uploads/upload-1/entries/entry-1/archive/definitions/section_definitions/0'
    const metainfo = new Metainfo({
      [definitionPath]: {
        m_def: sectionMDef,
        name: 'Element',
        quantities: [
          {
            m_def: quantityMDef,
            m_parent_index: 0,
            m_parent_sub_section: 'quantities',
            name: 'order_number',
            type: {type_kind: 'python', type_data: 'int'},
            shape: [],
          },
        ],
        sub_sections: [],
        base_sections: [],
      },
    })

    const section = metainfo.resolveSectionDef(definitionPath)
    const quantity = section.all_properties.order_number as Quantity

    expect(quantity.m_def).toBe(quantityMDef)
    expect(quantity.definition_reference).toBeUndefined()
    expect(getQuantityDefinitionReference(quantity)).toBeUndefined()
    expect(
      getQuantityDefinitionReference({
        ...quantity,
        definition_reference: 'entry_id:custom-schema.Element.order_number',
      }),
    ).toBe('entry_id:custom-schema.Element.order_number')
  })

  it('preserves the external declaration reference for custom quantities', () => {
    const metainfo = new Metainfo({
      'entry_id:custom-schema.Element@bd2ec0cb71840b0be1bcfb117c8873c934ffa8a6':
        {
          m_def: sectionMDef,
          name: 'Element',
          quantities: [
            {
              m_def: quantityMDef,
              m_parent_index: 0,
              name: 'order_number',
              type: {type_kind: 'python', type_data: 'int'},
              shape: [],
            },
          ],
          sub_sections: [],
          base_sections: [],
        },
    })

    const quantity = metainfo.resolveSectionDef(
      'entry_id:custom-schema.Element@bd2ec0cb71840b0be1bcfb117c8873c934ffa8a6',
    ).all_properties.order_number as Quantity

    expect(quantity.definition_reference).toBe(
      'entry_id:custom-schema.Element.order_number',
    )
  })

  it('preserves an explicit external owner when resolving through an alias', () => {
    const metainfo = new Metainfo({
      'entry_id:owner-b/section_definitions/0': {
        m_def: sectionMDef,
        name: 'Element',
        quantities: [
          {
            m_def: quantityMDef,
            m_parent_index: 0,
            name: 'order_number',
            type: {type_kind: 'python', type_data: 'int'},
            shape: [],
          },
        ],
        sub_sections: [],
        base_sections: [],
      },
    })

    const section = metainfo.resolveSectionDef('entry_id:owner-b.Element')
    const quantity = section.all_properties.order_number as Quantity

    expect(section.external_definition_reference).toBe(
      'entry_id:owner-b.Element',
    )
    expect(quantity.definition_reference).toBe(
      'entry_id:owner-b.Element.order_number',
    )
  })

  it('uses fetched package ownership for custom declaration references', () => {
    const packageId = 'bd2ec0cb71840b0be1bcfb117c8873c934ffa8a6'
    const packageDefinition = {
      section_definitions: [
        {
          m_def: sectionMDef,
          name: 'Element',
          quantities: [
            {
              m_def: quantityMDef,
              m_parent_index: 0,
              name: 'order_number',
              type: {type_kind: 'python', type_data: 'int'},
              shape: [],
            },
          ],
          sub_sections: [],
          base_sections: [],
        },
      ],
    }

    addFetchedMetainfoToGlobalCache(packageId, packageDefinition, {
      entryId: 'H8u5aV7VGlb32Jt9tmQSip4wOjaw',
    })

    const metainfo = new Metainfo({
      [`__fetched_metainfo__/${packageId}/section_definitions/0`]:
        packageDefinition.section_definitions[0],
    })
    const section = metainfo.resolveSectionDef(
      `__fetched_metainfo__/${packageId}/section_definitions/0`,
    )
    const quantity = section.all_properties.order_number as Quantity

    expect(section.external_definition_reference).toBe(
      'entry_id:H8u5aV7VGlb32Jt9tmQSip4wOjaw.Element',
    )
    expect(quantity.definition_reference).toBe(
      'entry_id:H8u5aV7VGlb32Jt9tmQSip4wOjaw.Element.order_number',
    )
  })

  it('resolves compact graph m_def wrappers through response metainfo', () => {
    const definitionPath =
      'metainfo/runschema.calculation/section_definitions/17'
    const metainfo = new Metainfo({
      [definitionPath]: {
        m_def: sectionMDef,
        name: 'Dos',
        quantities: [
          {
            m_def: quantityMDef,
            name: 'energies',
            type: {type_kind: 'python', type_data: 'float64'},
            shape: ['*'],
          },
        ],
        sub_sections: [],
        base_sections: [],
      },
    })

    const definition = metainfo.resolveSectionDef({
      m_def: definitionPath,
      m_def_id: '454fcabeeeea181bb41acdd52d7b425908e4f5c1',
    })

    expect(definition.name).toBe('Dos')
    expect(definition.all_properties.energies.name).toBe('energies')
  })

  it('preserves section more metadata when resolving definitions', () => {
    const metainfo = new Metainfo({
      'pkg.Event': {
        m_def: sectionMDef,
        name: 'Event',
        more: {label_quantity: 'name'},
        quantities: [],
        sub_sections: [],
        base_sections: [],
      },
    })

    expect(metainfo.resolveSectionDef('pkg.Event').more).toEqual({
      label_quantity: 'name',
    })
  })

  it('gets a section from the API response with identifier as key', () => {
    const id = 'id'
    const metainfo = new Metainfo({
      [id]: {
        name: 'MySection',
      },
    })
    const section = metainfo.resolveSectionDef(id)
    expect(section).toHaveProperty('name', 'MySection')
  })

  it('resolves base sections', () => {
    const id = 'id'
    const metainfo = new Metainfo({
      [id]: {
        name: 'MySection',
        base_sections: [id],
      },
    })
    const section = metainfo.resolveSectionDef(id)
    expect(section.name).toBe('MySection')
    expect(section.base_sections).toEqual([section])
    expect(section.all_base_sections).toEqual([section])
  })

  it('resolves references', () => {
    const id = 'id'
    const quantity = {
      name: 'myReference',
      type: {
        type_kind: 'reference',
        type_data: id,
      },
    }
    const metainfo = new Metainfo({
      [id]: {
        name: 'MySection',
        quantities: [quantity],
      },
    })
    const section = metainfo.resolveSectionDef(id)
    expect(section.name).toBe('MySection')
    expect(section.quantities[0].type).toHaveProperty('type_kind', 'reference')
    expect(section.quantities[0].type).toHaveProperty('type_data', section)
    expect(section.all_quantities.myReference).toMatchObject(
      section.quantities[0],
    )
    expect(section.all_properties.myReference).toMatchObject(
      section.quantities[0],
    )
  })

  it('resolves inherited properties despite a base/derived reference cycle', () => {
    const baseId = 'pkg.Base@aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa'
    const childId = 'pkg.Child@bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb'
    const metainfo = new Metainfo({
      [baseId]: {
        m_def: sectionMDef,
        name: 'Base',
        base_sections: [],
        quantities: [
          {
            m_def: quantityMDef,
            name: 'baseValue',
            type: {type_kind: 'python', type_data: 'str'},
            shape: [],
          },
          {
            // Reference back to the derived section: this is what triggers the cycle.
            m_def: quantityMDef,
            name: 'childRef',
            type: {type_kind: 'reference', type_data: childId},
            shape: [],
          },
        ],
        sub_sections: [],
      },
      [childId]: {
        m_def: sectionMDef,
        name: 'Child',
        base_sections: [baseId],
        quantities: [
          {
            m_def: quantityMDef,
            name: 'childValue',
            type: {type_kind: 'python', type_data: 'str'},
            shape: [],
          },
        ],
        sub_sections: [],
      },
    })

    // Resolve the base first so the derived section is resolved.
    metainfo.resolveSectionDef(baseId)
    const child = metainfo.resolveSectionDef(childId)

    expect(Object.keys(child.all_properties).sort()).toEqual([
      'baseValue',
      'childRef',
      'childValue',
    ])
  })

  it('resolves sub sections', () => {
    const id = 'id'
    const subSection = {
      name: 'mySubSection',
      sub_section: id,
    }
    const metainfo = new Metainfo({
      [id]: {
        name: 'MySection',
        sub_sections: [subSection],
      },
    })
    const section = metainfo.resolveSectionDef(id)
    expect(section.name).toBe('MySection')
    expect(section.sub_sections[0].sub_section).toBe(section)
    expect(section.all_sub_sections.mySubSection).toMatchObject(
      section.sub_sections[0],
    )
    expect(section.all_properties.mySubSection).toMatchObject(
      section.sub_sections[0],
    )
  })

  it('resolves local inner section references inside cached schema package scopes', () => {
    const metainfo = new Metainfo(
      {
        entries: {
          schemaEntry: {
            archive: {
              definitions: {
                section_definitions: [
                  {
                    name: 'ExperimentRecord',
                    sub_sections: [
                      {
                        name: 'sample',
                        sub_section:
                          '#/definitions/section_definitions/0/inner_section_definitions/0',
                      },
                    ],
                    inner_section_definitions: [
                      {
                        name: 'SampleSection',
                        quantities: [
                          {
                            m_def: quantityMDef,
                            name: 'sample_id',
                            type: {type_kind: 'python', type_data: 'str'},
                            shape: [],
                          },
                        ],
                        sub_sections: [],
                        base_sections: [],
                      },
                    ],
                    quantities: [],
                    base_sections: [],
                  },
                ],
              },
            },
          },
        },
      },
      globalMetainfo,
    )

    const section = metainfo.resolveSectionDef(
      'entries/schemaEntry/archive/definitions/section_definitions/0',
    )

    expect(section.all_sub_sections.sample.sub_section.name).toBe(
      'SampleSection',
    )
    expect(section.all_sub_sections.sample.sub_section.m_def).toBe(
      'entries/schemaEntry/archive/definitions/section_definitions/0/inner_section_definitions/0',
    )
    expect(
      section.all_sub_sections.sample.sub_section.all_quantities.sample_id.name,
    ).toBe('sample_id')
  })

  it('resolves local inner section references inside fetched metainfo packages', () => {
    const metainfo = new Metainfo(
      {
        __fetched_metainfo__: {
          '32164310c053cd3cc74f9393f03d53963b0f014b': {
            section_definitions: [
              {
                name: 'ExperimentRecord',
                sub_sections: [
                  {
                    name: 'sample',
                    sub_section:
                      '#/definitions/section_definitions/0/inner_section_definitions/0',
                  },
                ],
                inner_section_definitions: [
                  {
                    name: 'SampleSection',
                    quantities: [
                      {
                        m_def: quantityMDef,
                        name: 'sample_id',
                        type: {type_kind: 'python', type_data: 'str'},
                        shape: [],
                      },
                    ],
                    sub_sections: [],
                    base_sections: [],
                  },
                ],
                quantities: [],
                base_sections: [],
              },
            ],
          },
        },
      },
      globalMetainfo,
    )

    const section = metainfo.resolveSectionDef(
      '__fetched_metainfo__/32164310c053cd3cc74f9393f03d53963b0f014b/section_definitions/0',
    )

    expect(section.all_sub_sections.sample.sub_section.name).toBe(
      'SampleSection',
    )
    expect(section.all_sub_sections.sample.sub_section.m_def).toBe(
      '__fetched_metainfo__/32164310c053cd3cc74f9393f03d53963b0f014b/section_definitions/0/inner_section_definitions/0',
    )
    expect(
      section.all_sub_sections.sample.sub_section.all_quantities.sample_id.name,
    ).toBe('sample_id')
  })

  it('adds basic derived properties', () => {
    const id = 'id'
    const metainfo = new Metainfo({
      [id]: {
        base_sections: [id],
        name: 'MySection',
        quantities: [
          {
            name: 'myQuantity',
            type: {
              type_kind: 'Python',
              type_data: 'str',
            },
          },
        ],
        sub_sections: [
          {
            name: 'mySubSection',
            sub_section: id,
          },
        ],
      },
    })
    const section = metainfo.resolveSectionDef(id)
    expect(section).toHaveProperty('all_quantities')
    expect(section.all_quantities).toHaveProperty('myQuantity')
    expect(section).toHaveProperty('all_sub_sections')
    expect(section.all_sub_sections).toHaveProperty('mySubSection')
    expect(section).toHaveProperty('all_properties')
    expect(section.all_properties).toHaveProperty('myQuantity')
    expect(section.all_properties).toHaveProperty('mySubSection')
    expect(section).toHaveProperty('all_base_sections')
    expect(section.all_base_sections).toHaveLength(1)
  })

  it('resolves sections from qualified names when keyed by metainfo refs', () => {
    const metainfo = new Metainfo({
      'metainfo/example.schema/section_definitions/0': {
        m_def: 'nomad.metainfo.metainfo.Section',
        name: 'MySection',
      },
    })
    const section = metainfo.resolveSectionDef('example.schema.MySection')
    expect(section.name).toBe('MySection')
    expect(section.m_def).toBe('metainfo/example.schema/section_definitions/0')
    expect(section.m_def_requested).toBe(section.m_def)
  })

  it('does not mark unversioned qualified name aliases as fallback resolutions', () => {
    const definitionId = 'a8ba66dadf2a9aa15693ef5798e8f4b5fe66a773'
    const qualifiedName = 'nomad.datamodel.metainfo.eln.ELNInstrument'
    const realKey = `${qualifiedName}@${definitionId}`
    const metainfo = new Metainfo({
      [realKey]: {
        m_def: sectionMDef,
        name: 'ELNInstrument',
        qualified_name: qualifiedName,
        definition_id: definitionId,
        quantities: [],
        sub_sections: [],
        base_sections: [],
      },
    })

    const section = metainfo.resolveSectionDef(qualifiedName)
    expect(section.name).toBe('ELNInstrument')
    expect(section.m_def).toBe(realKey)
    expect(section.m_def_requested).toBe(realKey)
  })

  it('resolves sections from short m_def format qualified_name@definition_id', () => {
    const metainfo = new Metainfo({
      'metainfo/example.schema/section_definitions/0': {
        m_def: 'nomad.metainfo.metainfo.Section',
        name: 'MySection',
      },
    })
    const section = metainfo.resolveSectionDef(
      'example.schema.MySection@a4fc26727b8b3b1711ff8cea9896ac1910987509',
    )
    expect(section.name).toBe('MySection')
    expect(section.m_def).toBe('metainfo/example.schema/section_definitions/0')
  })

  it('resolves sections from short m_def format when metainfo refs are keyed by section name', () => {
    const definitionId = 'a4fc26727b8b3b1711ff8cea9896ac1910987509'
    const metainfo = new Metainfo({
      'metainfo/example.schema/section_definitions/MySection': {
        m_def: sectionMDef,
        name: 'MySection',
        definition_id: definitionId,
      },
    })

    const section = metainfo.resolveSectionDef(
      `example.schema.MySection@${definitionId}`,
    )

    expect(section.name).toBe('MySection')
    expect(section.m_def).toBe(
      'metainfo/example.schema/section_definitions/MySection',
    )
    expect(section.m_def_requested).toBe(section.m_def)
  })

  it('preserves explicit missing versions when aliasing by base name', () => {
    const definitionId = 'a4fc26727b8b3b1711ff8cea9896ac1910987509'
    const realKey = `example.schema.MySection@${definitionId}`
    const metainfo = new Metainfo({
      [realKey]: {
        m_def: sectionMDef,
        name: 'MySection',
        qualified_name: 'example.schema.MySection',
        definition_id: definitionId,
        quantities: [],
        sub_sections: [],
        base_sections: [],
      },
    })

    const section = metainfo.resolveSectionDef(
      'example.schema.MySection@unknown',
    )

    expect(section.name).toBe('MySection')
    expect(section.m_def).toBe(realKey)
    expect(section.m_def_requested).toBe('example.schema.MySection@unknown')
  })

  it('resolves sections from short m_def format when metainfo is keyed by stable refs', () => {
    const definitionId = 'a4fc26727b8b3b1711ff8cea9896ac1910987509'
    const metainfo = new Metainfo({
      [`example.schema.MySection@${definitionId}`]: {
        m_def: `example.schema.MySection@${definitionId}`,
        name: 'MySection',
      },
    })

    const section = metainfo.resolveSectionDef(
      `example.schema.MySection@${definitionId}`,
    )

    expect(section.name).toBe('MySection')
    expect(section.m_def).toBe(`example.schema.MySection@${definitionId}`)
  })

  it('resolves subsection type references by definition_id from short m_def strings', () => {
    const archiveSectionId = '1111111111111111111111111111111111111111'
    const entryDataId = '2222222222222222222222222222222222222222'
    const entryArchiveId = '3333333333333333333333333333333333333333'
    const metainfo = new Metainfo({
      'metainfo/nomad.datamodel/section_definitions/ArchiveSection': {
        m_def: sectionMDef,
        name: 'ArchiveSection',
        definition_id: archiveSectionId,
      },
      'metainfo/nomad.datamodel/section_definitions/EntryData': {
        m_def: sectionMDef,
        name: 'EntryData',
        definition_id: entryDataId,
        base_sections: [
          `nomad.datamodel.data.ArchiveSection@${archiveSectionId}`,
        ],
      },
      'metainfo/nomad.datamodel/section_definitions/EntryArchive': {
        m_def: sectionMDef,
        name: 'EntryArchive',
        definition_id: entryArchiveId,
        sub_sections: [
          {
            m_def: subSectionMDef,
            name: 'data',
            repeats: false,
            sub_section: `nomad.datamodel.data.EntryData@${entryDataId}`,
          },
        ],
      },
    })

    const entryArchive = metainfo.resolveSectionDef(
      `nomad.datamodel.data.EntryArchive@${entryArchiveId}`,
    )

    expect(entryArchive.all_sub_sections.data.sub_section.name).toBe(
      'EntryData',
    )
    expect(entryArchive.all_sub_sections.data.sub_section.m_def).toBe(
      'metainfo/nomad.datamodel/section_definitions/EntryData',
    )
    expect(
      entryArchive.all_sub_sections.data.sub_section.all_base_sections.map(
        (section) => section.name,
      ),
    ).toContain('ArchiveSection')
  })

  describe('name@latest fallback', () => {
    const buildData = (entries: Record<string, JSONObject>) => {
      const data: JSONObject = {...entries}
      const latestAliases = buildLatestAliases(data)
      return {data, latestAliases}
    }

    it('prefers an exact match over the @latest fallback', () => {
      const realKey = 'pkg.MySection@abc'
      const {data, latestAliases} = buildData({
        [realKey]: {m_def: sectionMDef, name: 'MySection'},
      })
      const metainfo = new Metainfo(data, undefined, latestAliases)

      const section = metainfo.resolveSectionDef(realKey)
      expect(section.name).toBe('MySection')
      expect(section.m_def).toBe(realKey)
      expect(section.m_def_requested).toBe(realKey)
    })

    it('falls back to @latest when the exact tag is missing', () => {
      const realKey = 'pkg.MySection@abc'
      const {data, latestAliases} = buildData({
        [realKey]: {m_def: sectionMDef, name: 'MySection'},
      })
      const metainfo = new Metainfo(data, undefined, latestAliases)

      const requested = 'pkg.MySection@unknown_tag'
      const section = metainfo.resolveSectionDef(requested)

      expect(section.name).toBe('MySection')
      // m_def must point to the real underlying identifier, never `@latest`.
      expect(section.m_def).toBe(realKey)
      expect(section.m_def).not.toMatch(/@latest$/)
      // m_def_requested preserves what the caller asked for, so callers can
      // detect the fallback by comparing the two fields.
      expect(section.m_def_requested).toBe(requested)
      expect(section.m_def_requested).not.toBe(section.m_def)
    })

    it('last entry wins when multiple definitions share a name', () => {
      const v1Key = 'pkg.MySection@v1'
      const v2Key = 'pkg.MySection@v2'
      // Insertion order determines which entry @latest ends up pointing to.
      const {data, latestAliases} = buildData({
        [v1Key]: {m_def: sectionMDef, name: 'MySection', label: 'first'},
        [v2Key]: {m_def: sectionMDef, name: 'MySection', label: 'second'},
      })
      const metainfo = new Metainfo(data, undefined, latestAliases)

      const section = metainfo.resolveSectionDef('pkg.MySection@unknown')
      expect(section.m_def).toBe(v2Key)
      expect(section.label).toBe('second')
    })

    it('m_def_requested matches m_def when the exact match was used', () => {
      const realKey = 'pkg.MySection@abc'
      const {data, latestAliases} = buildData({
        [realKey]: {m_def: sectionMDef, name: 'MySection'},
      })
      const metainfo = new Metainfo(data, undefined, latestAliases)

      const exactSection = metainfo.resolveSectionDef(realKey)
      expect(exactSection.m_def_requested).toBe(exactSection.m_def)

      const fallbackSection = metainfo.resolveSectionDef(
        'pkg.MySection@unknown',
      )
      expect(fallbackSection.m_def_requested).not.toBe(fallbackSection.m_def)
    })

    it('keeps the primary data clean of synthetic @latest entries', () => {
      // Direct iteration of `metainfo.data` should not see any @latest keys.
      // This is the main reason the aliases live in a sidecar.
      const fooKey = 'pkg.Foo@abc'
      const barKey = 'pkg.Bar@def'
      const {data, latestAliases} = buildData({
        [fooKey]: {m_def: sectionMDef, name: 'Foo', definition_id: 'abc'},
        [barKey]: {m_def: sectionMDef, name: 'Bar', definition_id: 'def'},
      })
      const metainfo = new Metainfo(data, undefined, latestAliases)

      const dataKeys = Object.keys(metainfo.data as JSONObject)
      expect(dataKeys).toEqual([fooKey, barKey])
      expect(dataKeys.some((k) => k.endsWith('@latest'))).toBe(false)

      // The sidecar carries the aliases.
      expect(Object.keys(latestAliases.data)).toEqual([
        'pkg.Foo@latest',
        'pkg.Bar@latest',
      ])

      // And resolving by definition_id alone still goes to the real entries —
      // the alias index is no longer polluted by synthetic keys.
      const foo = metainfo.resolveSectionDef('abc')
      const bar = metainfo.resolveSectionDef('def')
      expect(foo.name).toBe('Foo')
      expect(bar.name).toBe('Bar')
    })
  })
})

describe('removeInternalRefs', () => {
  it('removes internal refs in a JSON object', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const data: any = {
      m_def: {
        all_sub_sections: {
          child_with_m_def: {
            sub_section: 'm_def',
          },
          child_repeats_with_m_def: {
            sub_section: 'm_def',
            repeats: true,
          },
          child_list_with_m_def: {
            sub_section: 'm_def',
            repeats: true,
          },
        },
      },
      value: '__INTERNAL__:',
      child: {
        value: '__INTERNAL__:',
      },
      child_list: ['__INTERNAL__:', 'not internal'],
      recursive: {
        child: {
          child: '__INTERNAL__:',
        },
      },
      child_full_list: ['__INTERNAL__:', '__INTERNAL__:'],
      child_with_m_def: '__INTERNAL__:',
      child_repeats_with_m_def: '__INTERNAL__:',
      child_list_with_m_def: ['__INTERNAL__:'],
    }
    removeInternalRefs(data)

    expect(data.value).toEqual({})
    expect(data.child.value).toEqual({})
    expect(data.child_list).toEqual([null, 'not internal'])
    expect(data.recursive.child.child).toEqual({})
    expect(data.child_full_list).toEqual([])
    expect(data.child_with_m_def).toEqual({m_def: 'm_def'})
    expect(data.child_repeats_with_m_def).toEqual([])
    expect(data.child_list_with_m_def).toEqual([{m_def: 'm_def'}])
  })

  it('does not resolve subsection metadata for ordinary values', () => {
    const definition = {} as Section
    Object.defineProperty(definition, 'all_sub_sections', {
      get() {
        throw new Error('Subsection metadata should remain lazy')
      },
    })
    const data = {
      m_def: definition,
      value: 'ordinary value',
      child: {value: 1},
    } as unknown as JSONObject

    expect(() => removeInternalRefs(data)).not.toThrow()
  })

  it('does not resolve lazy derived metadata for internal references', () => {
    const childDefinition = {name: 'Child'} as Section
    const definition = {
      base_sections: [],
      sub_sections: [
        {
          name: 'child',
          repeats: false,
          sub_section: childDefinition,
        } as SubSection,
      ],
    } as unknown as Section
    Object.defineProperty(definition, 'all_sub_sections', {
      configurable: true,
      enumerable: true,
      get() {
        throw new Error('Derived subsection metadata should remain lazy')
      },
    })
    const data = {
      m_def: definition,
      child: '__INTERNAL__:',
    } as unknown as JSONObject

    expect(() => removeInternalRefs(data)).not.toThrow()
    expect(data.child).toEqual({m_def: childDefinition})
  })

  it('does not revisit cyclic response objects', () => {
    const data = {value: 'ordinary value'} as JSONObject
    data.self = data

    expect(() => removeInternalRefs(data)).not.toThrow()
    expect(data.self).toBe(data)
  })
})

describe('resolveAllMDefs', () => {
  it('resolves m_defs in a JSON object', () => {
    const data: JSONObject = {
      m_def: 'root',
      child_with_m_def: {
        m_def: 'child_with_m_def',
        child: {
          m_def: 'child_with_mdef/child',
        },
      },
      child_without_m_def: {
        child_child: {
          m_def: 'child_without_m_def/child',
        },
      },
      array: [
        {
          m_def: 'array/0',
        },
        {
          m_def: 'array/1',
          child: {
            m_def: 'array/1/child',
          },
        },
        {
          child: {
            m_def: 'array/2/child',
          },
        },
      ],
    }

    const resolve = vi.fn().mockImplementation((m_def: string) => m_def)
    resolveAllMDefs(data, {resolveSectionDef: resolve} as unknown as Metainfo)

    expect(resolve).toHaveBeenNthCalledWith(1, 'root')
    expect(resolve).toHaveBeenNthCalledWith(2, 'child_with_m_def')
    expect(resolve).toHaveBeenNthCalledWith(3, 'child_with_mdef/child')
    expect(resolve).toHaveBeenNthCalledWith(4, 'child_without_m_def/child')
    expect(resolve).toHaveBeenNthCalledWith(5, 'array/0')
    expect(resolve).toHaveBeenNthCalledWith(6, 'array/1')
    expect(resolve).toHaveBeenNthCalledWith(7, 'array/1/child')
    expect(resolve).toHaveBeenNthCalledWith(8, 'array/2/child')
  })

  it('uses response-local metainfo for short identifiers', () => {
    setGlobalMetainfoData({})

    const response: JSONObject = {
      metainfo: {
        'example.schema': {
          section_definitions: {
            MySection: {
              m_def: sectionMDef,
              name: 'MySection',
              definition_id: 'abc123',
              quantities: [
                {
                  m_def: quantityMDef,
                  name: 'label',
                  type: {type_kind: 'python', type_data: 'str'},
                  shape: [],
                },
              ],
              sub_sections: [],
              base_sections: [],
            },
          },
        },
      },
      entries: {
        entryId: {
          archive: {
            data: {
              m_def: 'example.schema.MySection@abc123',
              label: 'H2O',
            },
          },
        },
      },
    }

    resolveAllMDefs(response)

    const definition = (response.entries as JSONObject).entryId as JSONObject
    const data = (definition.archive as JSONObject).data as JSONObject
    const resolvedSection = data.m_def as Section

    expect(resolvedSection.name).toBe('MySection')
    expect(resolvedSection.all_quantities.label.name).toBe('label')
  })

  it('normalizes inline raw m_def objects into resolved sections', () => {
    setGlobalMetainfoData({})

    const response: JSONObject = {
      metainfo: {
        'example.schema': {
          section_definitions: {
            Element: {
              m_def: sectionMDef,
              name: 'Element',
              definition_id: 'element123',
              quantities: [],
              sub_sections: [],
              base_sections: [],
            },
          },
        },
      },
      data: {
        m_def: {
          m_def: sectionMDef,
          qualified_name: 'example.schema.Composition',
          definition_id: 'composition123',
          name: 'Composition',
          quantities: [
            {
              m_def: quantityMDef,
              name: 'composition',
              type: {type_kind: 'python', type_data: 'str'},
              shape: [],
            },
          ],
          sub_sections: [
            {
              m_def: subSectionMDef,
              name: 'elements',
              repeats: true,
              sub_section: 'example.schema.Element@element123',
            },
          ],
          base_sections: [],
        },
      },
    }

    resolveAllMDefs(response)

    const resolvedSection = (response.data as JSONObject).m_def as Section

    expect(resolvedSection.name).toBe('Composition')
    expect(resolvedSection.all_sub_sections.elements.sub_section.name).toBe(
      'Element',
    )
  })
})

describe('resolveGraphResponseMDefs', () => {
  afterEach(() => {
    setGlobalMetainfoData({})
  })

  it('fetches missing historical package definitions by id', async () => {
    const fetchMetainfoById = vi.fn().mockResolvedValue({
      section_definitions: [
        {
          m_def: sectionMDef,
          qualified_name: 'external.schema.ExternalSection',
          definition_id: 'deadbeefdeadbeefdeadbeefdeadbeefdeadbeef',
          name: 'ExternalSection',
          quantities: [
            {
              m_def: quantityMDef,
              name: 'value',
              type: {type_kind: 'python', type_data: 'str'},
              shape: [],
            },
          ],
          sub_sections: [],
          base_sections: [],
        },
      ],
    })

    const response: JSONObject = {
      data: {
        m_def:
          'external.schema.ExternalSection@deadbeefdeadbeefdeadbeefdeadbeefdeadbeef',
        value: 'test',
      },
    }

    await resolveGraphResponseMDefs(response, fetchMetainfoById)

    expect(fetchMetainfoById).toHaveBeenCalledWith(
      'deadbeefdeadbeefdeadbeefdeadbeefdeadbeef',
    )
    expect(((response.data as JSONObject).m_def as Section).name).toBe(
      'ExternalSection',
    )
  })

  it('uses bundled metainfo for historical references to built-in definitions', async () => {
    const bundledId = '1111111111111111111111111111111111111111'
    const historicalId = '2222222222222222222222222222222222222222'
    const qualifiedName = 'nomad.datamodel.EntryArchive'
    setGlobalMetainfoData({
      [`${qualifiedName}@${bundledId}`]: {
        m_def: sectionMDef,
        qualified_name: qualifiedName,
        definition_id: bundledId,
        name: 'EntryArchive',
        quantities: [],
        sub_sections: [],
        base_sections: [],
      },
    })
    const fetchMetainfoById = vi.fn()
    const response: JSONObject = {
      archive: {
        m_def: `${qualifiedName}@${historicalId}`,
      },
    }

    await resolveGraphResponseMDefs(response, fetchMetainfoById)

    expect(fetchMetainfoById).not.toHaveBeenCalled()
    expect(((response.archive as JSONObject).m_def as Section).name).toBe(
      'EntryArchive',
    )
  })

  it('fetches missing definitions from bare m_def_id values', async () => {
    const definitionId = 'feedfacefeedfacefeedfacefeedfacefeedface'
    const fetchMetainfoById = vi.fn().mockResolvedValue({
      section_definitions: [
        {
          m_def: sectionMDef,
          qualified_name: 'external.schema.ExternalSection',
          definition_id: definitionId,
          name: 'ExternalSection',
          quantities: [
            {
              m_def: quantityMDef,
              name: 'value',
              type: {type_kind: 'python', type_data: 'str'},
              shape: [],
            },
          ],
          sub_sections: [],
          base_sections: [],
        },
      ],
    })

    const response: JSONObject = {
      data: {
        m_def: 'external.schema.ExternalSection',
        m_def_id: definitionId,
        value: 'test',
      },
    }

    await resolveGraphResponseMDefs(response, fetchMetainfoById)

    expect(fetchMetainfoById).toHaveBeenCalledWith(definitionId)
    expect(((response.data as JSONObject).m_def as Section).name).toBe(
      'ExternalSection',
    )
  })

  it('does not fetch standalone definition ids from layout response data', async () => {
    const layoutDefinitionId = 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa'
    const fetchMetainfoById = vi.fn()
    const response: JSONObject = {
      entries: {
        entryId: {
          matching_layouts: [
            {
              id: 'default',
              overview: {
                type: 'section',
                definition_id: layoutDefinitionId,
              },
            },
          ],
        },
      },
    }

    await resolveGraphResponseMDefs(response, fetchMetainfoById)

    expect(fetchMetainfoById).not.toHaveBeenCalled()
  })

  it('does not fetch historical ids from inherited archive sections', async () => {
    const historicalRunId = 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa'
    const historicalCalculationId = 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb'
    const fetchMetainfoById = vi.fn()
    const response: JSONObject = {
      entries: {
        entryId: {
          archive: {
            run: [
              {
                m_def: historicalRunId,
                calculation: [
                  {
                    m_def: historicalCalculationId,
                  },
                ],
              },
            ],
          },
        },
      },
    }

    await resolveGraphResponseMDefs(response, fetchMetainfoById)

    expect(fetchMetainfoById).not.toHaveBeenCalled()
  })

  it('restores the bundled EntryArchive definition on an empty graph archive', async () => {
    setGlobalMetainfoData({
      'metainfo/nomad.datamodel/section_definitions/EntryArchive': {
        m_def: sectionMDef,
        name: 'EntryArchive',
        qualified_name: 'nomad.datamodel.datamodel.EntryArchive',
        quantities: [],
        sub_sections: [
          {
            m_def: subSectionMDef,
            name: 'metadata',
            sub_section: 'nomad.datamodel.EntryMetadata',
          },
        ],
        base_sections: [],
      },
    })
    const response: JSONObject = {
      entries: {
        entryId: {
          archive: {},
        },
      },
    }

    await resolveGraphResponseMDefs(response)

    const entry = (response.entries as JSONObject).entryId as JSONObject
    expect(((entry.archive as JSONObject).m_def as Section).name).toBe(
      'EntryArchive',
    )
  })

  it('does not fetch nested definitions from archive metadata', async () => {
    const dataDefinitionId = '1111111111111111111111111111111111111111'
    const metadataDefinitionId = '4444444444444444444444444444444444444444'
    const definitionsReferenceId = '5555555555555555555555555555555555555555'
    const entryMetadataDefinitionId = '6666666666666666666666666666666666666666'

    const fetchMetainfoById = vi.fn().mockImplementation((definitionId) => {
      const name =
        definitionId === dataDefinitionId ? 'EntryData' : 'ExternalBase'
      return Promise.resolve({
        section_definitions: [
          {
            m_def: sectionMDef,
            qualified_name: `external.schema.${name}`,
            definition_id: definitionId,
            name,
            quantities: [],
            sub_sections: [],
            base_sections: [],
          },
        ],
      })
    })

    const response: JSONObject = {
      entries: {
        entryId: {
          metadata: {
            section_defs: [
              {
                definition_id: entryMetadataDefinitionId,
              },
            ],
          },
          archive: {
            data: {
              m_def: `external.schema.EntryData@${dataDefinitionId}`,
            },
            metadata: {
              search_index: {
                definition_id: metadataDefinitionId,
              },
            },
            definitions: {
              section_definitions: [
                {
                  m_def: sectionMDef,
                  name: 'LocalSection',
                  quantities: [],
                  sub_sections: [],
                  base_sections: [
                    `external.schema.ExternalBase@${definitionsReferenceId}`,
                  ],
                },
              ],
            },
          },
        },
      },
    }

    await resolveGraphResponseMDefs(response, fetchMetainfoById)

    expect(fetchMetainfoById).toHaveBeenCalledTimes(2)
    expect(fetchMetainfoById).toHaveBeenCalledWith(dataDefinitionId)
    expect(fetchMetainfoById).toHaveBeenCalledWith(definitionsReferenceId)
    expect(fetchMetainfoById).not.toHaveBeenCalledWith(metadataDefinitionId)
    expect(fetchMetainfoById).not.toHaveBeenCalledWith(
      entryMetadataDefinitionId,
    )

    const entry = (response.entries as JSONObject).entryId as JSONObject
    const archive = entry.archive as JSONObject
    expect(((archive.data as JSONObject).m_def as Section).name).toBe(
      'EntryData',
    )
  })

  it('fetches nested custom schema definitions from archive data', async () => {
    const parentId = 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa'
    const baseStepId = 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb'
    const customStepId = 'cccccccccccccccccccccccccccccccccccccccc'

    // The bundled metainfo is keyed by `qualified_name@definition_id`.
    setGlobalMetainfoData({
      [`plugin.schema.Step@${baseStepId}`]: {
        m_def: sectionMDef,
        qualified_name: 'plugin.schema.Step',
        definition_id: baseStepId,
        name: 'Step',
        quantities: [
          {
            m_def: quantityMDef,
            name: 'recommended',
            type: {type_kind: 'python', type_data: 'bool'},
            shape: [],
          },
        ],
        sub_sections: [],
        base_sections: [],
      },
      [`plugin.schema.Parent@${parentId}`]: {
        m_def: sectionMDef,
        qualified_name: 'plugin.schema.Parent',
        definition_id: parentId,
        name: 'Parent',
        quantities: [],
        base_sections: [],
        sub_sections: [
          {
            m_def: subSectionMDef,
            name: 'steps',
            repeats: true,
            sub_section: `plugin.schema.Step@${baseStepId}`,
          },
        ],
      },
    })

    const fetchMetainfoById = vi.fn().mockResolvedValue({
      packageDefinition: {
        m_def: 'nomad.metainfo.metainfo.Package',
        name: 'BayesianOptimizationCampaign',
        section_definitions: [
          {
            m_def: sectionMDef,
            definition_id: customStepId,
            name: 'CampaignStep',
            base_sections: [`plugin.schema.Step@${baseStepId}`],
            quantities: [
              {
                m_def: quantityMDef,
                name: 'mass',
                type: {type_kind: 'numpy', type_data: 'float64'},
                shape: [],
              },
            ],
            sub_sections: [],
          },
        ],
      },
      entryId: 'entryId',
      uploadId: 'uploadId',
    })

    const response: JSONObject = {
      entries: {
        entryId: {
          archive: {
            data: {
              m_def: `plugin.schema.Parent@${parentId}`,
              steps: [
                {
                  m_def: `entry_id:entryId.CampaignStep@${customStepId}`,
                  m_def_id: customStepId,
                },
              ],
            },
          },
        },
      },
    }

    await resolveGraphResponseMDefs(response, fetchMetainfoById)

    // Only the entry local schema is fetched, the rest is bundled.
    expect(fetchMetainfoById).toHaveBeenCalledTimes(1)
    expect(fetchMetainfoById).toHaveBeenCalledWith(customStepId)

    const data = (
      ((response.entries as JSONObject).entryId as JSONObject)
        .archive as JSONObject
    ).data as JSONObject
    const step = (data.steps as JSONObject[])[0]
    // Before the fix this was 'Step', the type declared by the parent subsection.
    expect((step.m_def as Section).name).toBe('CampaignStep')
    expect((step.m_def as Section).all_properties?.mass).toBeDefined()
    expect((step.m_def as Section).all_properties?.recommended).toBeDefined()
  })

  const createMissingDefinitionResponse = (
    definitionId: string,
  ): (() => JSONObject) => {
    return () => ({
      entries: {
        entryId: {
          archive: {
            data: {m_def: `entry_id:entryId.Missing@${definitionId}`},
          },
        },
      },
    })
  }

  it('does not request a definition id again after a 404', async () => {
    const missingId = 'eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee'
    const fetchMetainfoById = vi
      .fn()
      .mockRejectedValue(
        Object.assign(new Error('Package not found'), {statusCode: 404}),
      )
    const createResponse = createMissingDefinitionResponse(missingId)

    await resolveGraphResponseMDefs(createResponse(), fetchMetainfoById)
    await resolveGraphResponseMDefs(createResponse(), fetchMetainfoById)

    expect(fetchMetainfoById).toHaveBeenCalledTimes(1)

    // Reprocessing an upload clears the record, so the id is tried again.
    clearFetchedMetainfoCache()
    await resolveGraphResponseMDefs(createResponse(), fetchMetainfoById)

    expect(fetchMetainfoById).toHaveBeenCalledTimes(2)
  })

  it('does not request a definition id again after an empty response', async () => {
    const missingId = 'cccccccccccccccccccccccccccccccccccccccc'
    const fetchMetainfoById = vi.fn().mockResolvedValue(undefined)
    const createResponse = createMissingDefinitionResponse(missingId)

    await resolveGraphResponseMDefs(createResponse(), fetchMetainfoById)
    await resolveGraphResponseMDefs(createResponse(), fetchMetainfoById)

    expect(fetchMetainfoById).toHaveBeenCalledTimes(1)
  })

  it('requests a definition id again after a non-404 failure', async () => {
    const missingId = 'dddddddddddddddddddddddddddddddddddddddd'
    const fetchMetainfoById = vi
      .fn()
      .mockRejectedValue(
        Object.assign(new Error('Internal server error'), {statusCode: 500}),
      )
    const createResponse = createMissingDefinitionResponse(missingId)

    await resolveGraphResponseMDefs(createResponse(), fetchMetainfoById)
    await resolveGraphResponseMDefs(createResponse(), fetchMetainfoById)

    expect(fetchMetainfoById).toHaveBeenCalledTimes(2)
  })

  it('requests a definition id again after a failure without a status', async () => {
    const missingId = 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb'
    // Connection level failures never carry a response, so they must stay retryable.
    const fetchMetainfoById = vi
      .fn()
      .mockRejectedValue(new Error('Network Error'))
    const createResponse = createMissingDefinitionResponse(missingId)

    await resolveGraphResponseMDefs(createResponse(), fetchMetainfoById)
    await resolveGraphResponseMDefs(createResponse(), fetchMetainfoById)

    expect(fetchMetainfoById).toHaveBeenCalledTimes(2)
  })

  it('does not fetch declaration ids from compiled metainfo', async () => {
    const sectionDefinitionId = '1111111111111111111111111111111111111111'
    const quantityDefinitionId = '2222222222222222222222222222222222222222'
    const quantityMDefId = '3333333333333333333333333333333333333333'
    const subSectionDefinitionId = '4444444444444444444444444444444444444444'
    const externalSectionId = '5555555555555555555555555555555555555555'
    const fetchMetainfoById = vi.fn().mockResolvedValue({
      section_definitions: [
        {
          m_def: sectionMDef,
          qualified_name: 'external.schema.ExternalSection',
          definition_id: externalSectionId,
          name: 'ExternalSection',
          quantities: [],
          sub_sections: [],
          base_sections: [],
        },
      ],
    })
    const response: JSONObject = {
      metainfo: {
        'example.schema': {
          section_definitions: [
            {
              m_def: sectionMDef,
              qualified_name: 'example.schema.LocalSection',
              definition_id: sectionDefinitionId,
              name: 'LocalSection',
              quantities: [
                {
                  m_def: quantityMDef,
                  m_def_id: quantityMDefId,
                  definition_id: quantityDefinitionId,
                  name: 'value',
                  type: {type_kind: 'python', type_data: 'str'},
                  shape: [],
                },
              ],
              sub_sections: [
                {
                  m_def: subSectionMDef,
                  definition_id: subSectionDefinitionId,
                  name: 'child',
                  sub_section: `external.schema.ExternalSection@${externalSectionId}`,
                },
              ],
              base_sections: [],
            },
          ],
        },
      },
    }

    await resolveGraphResponseMDefs(response, fetchMetainfoById)

    expect(fetchMetainfoById).toHaveBeenCalledTimes(1)
    expect(fetchMetainfoById).toHaveBeenCalledWith(externalSectionId)
    expect(fetchMetainfoById).not.toHaveBeenCalledWith(quantityDefinitionId)
    expect(fetchMetainfoById).not.toHaveBeenCalledWith(quantityMDefId)
    expect(fetchMetainfoById).not.toHaveBeenCalledWith(subSectionDefinitionId)
  })

  it('keeps resolving available definitions when another definition fetch fails', async () => {
    const availableId = 'deadbeefdeadbeefdeadbeefdeadbeefdeadbeef'
    const missingId = 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa'
    const fetchMetainfoById = vi.fn().mockImplementation((definitionId) => {
      if (definitionId === missingId) {
        return Promise.reject(new Error('Package not found'))
      }
      return Promise.resolve({
        section_definitions: [
          {
            m_def: sectionMDef,
            qualified_name: 'external.schema.ExternalSection',
            definition_id: availableId,
            name: 'ExternalSection',
            quantities: [],
            sub_sections: [],
            base_sections: [],
          },
        ],
      })
    })

    const response: JSONObject = {
      data: {
        m_def: `external.schema.ExternalSection@${availableId}`,
        unresolved: {
          m_def: `external.schema.MissingSection@${missingId}`,
        },
      },
    }

    await expect(
      resolveGraphResponseMDefs(response, fetchMetainfoById),
    ).resolves.toBeUndefined()

    expect(fetchMetainfoById).toHaveBeenCalledWith(availableId)
    expect(fetchMetainfoById).toHaveBeenCalledWith(missingId)
    expect(((response.data as JSONObject).m_def as Section).name).toBe(
      'ExternalSection',
    )
    expect(
      (
        ((response.data as JSONObject).unresolved as JSONObject)
          .m_def as Section
      ).name,
    ).toBe(`MissingSection@${missingId}`)
  })

  it('keeps runtime definitions scoped to their graph response', () => {
    const data: JSONObject = {
      metainfo: {
        'plugin.schema': {
          section_definitions: [
            {
              name: 'PluginSection',
              base_sections: [],
              quantities: [],
              sub_sections: [],
            },
          ],
        },
      },
      archive: {
        data: {
          m_def: 'metainfo/plugin.schema/section_definitions/0',
        },
      },
    }

    resolveAllMDefs(data)

    expect((data.archive as JSONObject).data).toMatchObject({
      m_def: expect.objectContaining({
        name: 'PluginSection',
        m_def: 'metainfo/plugin.schema/section_definitions/0',
      }),
    })
    expect(
      (globalMetainfo.data as JSONObject)[
        'metainfo/plugin.schema/section_definitions/0'
      ],
    ).toBeUndefined()
  })

  it('reuses a stable definition resolved on the parent metainfo', () => {
    const key = `nomad.datamodel.Example@${'a'.repeat(40)}`
    const raw = {
      m_def: sectionMDef,
      name: 'Example',
      base_sections: [],
      quantities: [
        {
          m_def: quantityMDef,
          name: 'value',
          type: {type_kind: 'python', type_data: 'str'},
          shape: [],
        },
      ],
      sub_sections: [],
    }
    const parent = new Metainfo({[key]: raw})
    const first = new Metainfo({archive: {m_def: key}}, parent)
    const second = new Metainfo({archive: {m_def: key}}, parent)

    const firstSection = first.resolveSectionDef(key)
    const secondSection = second.resolveSectionDef(key)

    expect(secondSection).toBe(firstSection)
    expect(secondSection).toBe(parent.resolvedSections[key])
    expect((secondSection.all_properties.value as Quantity).name).toBe('value')
  })

  it('does not reuse an unusable definition cached on the parent', () => {
    const key = `nomad.datamodel.Example@${'b'.repeat(40)}`
    const raw = {
      m_def: sectionMDef,
      name: 'Example',
      base_sections: [],
      quantities: [],
      sub_sections: [],
    }
    const parent = new Metainfo({[key]: raw})
    const stale = {m_def: key, name: 'Stale'} as Section
    parent.resolvedSections[key] = stale
    const child = new Metainfo({[key]: raw}, parent)

    const section = child.resolveSectionDef(key)

    expect(section.name).toBe('Example')
    expect(section).not.toBe(stale)
    expect(isUsableSectionDefinition(section)).toBe(true)
  })

  it('does not reuse a positional definition from a previous response', () => {
    const createResponse = (name: string): JSONObject => ({
      metainfo: {
        'plugin.schema': {
          section_definitions: [
            {name, base_sections: [], quantities: [], sub_sections: []},
          ],
        },
      },
      archive: {
        data: {m_def: 'metainfo/plugin.schema/section_definitions/0'},
      },
    })
    const first = createResponse('FirstRevision')
    const second = createResponse('SecondRevision')

    resolveAllMDefs(first)
    resolveAllMDefs(second)

    expect(
      ((first.archive as JSONObject).data as JSONObject).m_def,
    ).toMatchObject({name: 'FirstRevision'})
    expect(
      ((second.archive as JSONObject).data as JSONObject).m_def,
    ).toMatchObject({name: 'SecondRevision'})
  })

  it('prefers a fresh response definition over a stale cached scope', () => {
    const createResponse = (name: string): JSONObject => ({
      metainfo: {
        'plugin.schema': {
          section_definitions: [
            {name, base_sections: [], quantities: [], sub_sections: []},
          ],
        },
      },
      archive: {
        data: {m_def: 'metainfo/plugin.schema/section_definitions/0'},
      },
    })
    cacheMetainfoScope('same-entry', createResponse('StaleRevision'))
    const fresh = createResponse('FreshRevision')

    resolveAllMDefs(fresh)

    expect(
      ((fresh.archive as JSONObject).data as JSONObject).m_def,
    ).toMatchObject({name: 'FreshRevision'})
  })

  it('resolves response-local definitions with the global cache as fallback', () => {
    const previousData = globalMetainfo.data
    const previousResolvedSections = globalMetainfo.resolvedSections
    const previousResolvedCategories = globalMetainfo.resolvedCategories

    try {
      globalMetainfo.data = {}
      globalMetainfo.resolvedSections = {}
      globalMetainfo.resolvedCategories = {}

      const data: JSONObject = {
        metainfo: {
          'nomad.datamodel.data': {
            section_definitions: [
              {
                name: 'ArchiveSection',
                base_sections: [],
                quantities: [],
                sub_sections: [],
              },
              {
                name: 'EntryData',
                base_sections: [
                  'metainfo/nomad.datamodel.data/section_definitions/0',
                ],
                quantities: [],
                sub_sections: [],
              },
            ],
          },
        },
        uploads: {
          uploadId: {
            entries: {
              entryId: {
                archive: {
                  definitions: {
                    section_definitions: [
                      {
                        name: 'RuntimeSection',
                        base_sections: [
                          'metainfo/nomad.datamodel.data/section_definitions/1',
                        ],
                        quantities: [],
                        sub_sections: [],
                      },
                    ],
                  },
                },
              },
            },
          },
        },
        archive: {
          data: {
            m_def:
              'uploads/uploadId/entries/entryId/archive/definitions/section_definitions/0',
          },
        },
      }

      resolveAllMDefs(data)

      expect((data.archive as JSONObject).data).toMatchObject({
        m_def: expect.objectContaining({
          name: 'RuntimeSection',
          m_def:
            'uploads/uploadId/entries/entryId/archive/definitions/section_definitions/0',
          base_sections: [
            expect.objectContaining({
              name: 'EntryData',
            }),
          ],
        }),
      })
    } finally {
      globalMetainfo.data = previousData
      globalMetainfo.resolvedSections = previousResolvedSections
      globalMetainfo.resolvedCategories = previousResolvedCategories
      globalMetainfo.aliasIndex = undefined
      globalMetainfo.latestAliases = buildLatestAliases(
        previousData as JSONObject,
      )
    }
  })
})

describe('fillSection', () => {
  const createSection = (
    name: string,
    overrides: Partial<Section> = {},
  ): Section => ({
    m_raw: {} as MSectionResponse,
    m_resolved: false,
    m_def: `metainfo/test/section_definitions/${name}`,
    m_annotations: {},
    name,
    base_sections: [],
    quantities: [],
    sub_sections: [],
    all_base_sections: [],
    all_quantities: {},
    all_sub_sections: {},
    all_properties: {},
    ...overrides,
  })

  const createQuantity = (name: string): Quantity => ({
    m_def: quantityMDef,
    m_type: 'quantity',
    name,
    type: {type_kind: 'python', type_data: 'str'},
    shape: [],
    m_annotations: {},
  })

  const createSubSection = (
    name: string,
    sub_section: Section,
  ): SubSection => ({
    m_def: subSectionMDef,
    m_type: 'sub_section',
    name,
    repeats: false,
    sub_section,
  })

  it('fills section with no base sections', () => {
    const quantity1 = createQuantity('quantity1')
    const quantity2 = createQuantity('quantity2')
    const targetSection = createSection('Target')
    const subSection1 = createSubSection('subSection1', targetSection)

    const section = createSection('TestSection', {
      quantities: [quantity1, quantity2],
      sub_sections: [subSection1],
    })

    fillSection(section)

    expect(section.all_base_sections).toEqual([])
    expect(section.all_quantities).toEqual({
      quantity1,
      quantity2,
    })
    expect(section.all_sub_sections).toEqual({
      subSection1,
    })
    expect(section.all_properties).toEqual({
      quantity1,
      quantity2,
      subSection1,
    })
  })

  it('fills section with single base section', () => {
    const baseQuantity = createQuantity('baseQuantity')
    const targetSection = createSection('Target')
    const baseSubSection = createSubSection('baseSubSection', targetSection)

    const baseSection = createSection('BaseSection', {
      quantities: [baseQuantity],
      sub_sections: [baseSubSection],
    })

    const childQuantity = createQuantity('childQuantity')
    const childSubSection = createSubSection('childSubSection', targetSection)

    const section = createSection('TestSection', {
      base_sections: [baseSection],
      quantities: [childQuantity],
      sub_sections: [childSubSection],
    })

    fillSection(section)

    expect(section.all_base_sections).toEqual([baseSection])
    expect(section.all_quantities).toEqual({
      baseQuantity,
      childQuantity,
    })
    expect(section.all_sub_sections).toEqual({
      baseSubSection,
      childSubSection,
    })
    expect(section.all_properties).toEqual({
      baseQuantity,
      childQuantity,
      baseSubSection,
      childSubSection,
    })
  })

  it('handles multiple levels of inheritance', () => {
    const grandparentQuantity = createQuantity('grandparentQuantity')
    const targetSection = createSection('Target')
    const grandparentSubSection = createSubSection(
      'grandparentSubSection',
      targetSection,
    )

    const grandparentSection = createSection('GrandparentSection', {
      quantities: [grandparentQuantity],
      sub_sections: [grandparentSubSection],
    })

    const parentQuantity = createQuantity('parentQuantity')
    const parentSubSection = createSubSection('parentSubSection', targetSection)

    const parentSection = createSection('ParentSection', {
      base_sections: [grandparentSection],
      quantities: [parentQuantity],
      sub_sections: [parentSubSection],
    })

    const childQuantity = createQuantity('childQuantity')
    const childSubSection = createSubSection('childSubSection', targetSection)

    const section = createSection('TestSection', {
      base_sections: [parentSection],
      quantities: [childQuantity],
      sub_sections: [childSubSection],
    })

    fillSection(section)

    expect(section.all_base_sections).toEqual([
      grandparentSection,
      parentSection,
    ])
    expect(section.all_quantities).toEqual({
      grandparentQuantity,
      parentQuantity,
      childQuantity,
    })
    expect(section.all_sub_sections).toEqual({
      grandparentSubSection,
      parentSubSection,
      childSubSection,
    })
    expect(section.all_properties).toEqual({
      grandparentQuantity,
      parentQuantity,
      childQuantity,
      grandparentSubSection,
      parentSubSection,
      childSubSection,
    })
  })

  it('handles child properties overriding parent properties', () => {
    const baseQuantity = createQuantity('sameName')
    baseQuantity.m_annotations = {eln: [{label: 'Base Quantity'}]} // Add annotation to differentiate
    const targetSection = createSection('Target')
    const baseSubSection = createSubSection('sameSubName', targetSection)

    const baseSection = createSection('BaseSection', {
      quantities: [baseQuantity],
      sub_sections: [baseSubSection],
    })

    const childQuantity = createQuantity('sameName') // Override
    childQuantity.m_annotations = {eln: [{label: 'Child Quantity'}]} // Add annotation to differentiate
    const childSubSection = createSubSection('sameSubName', targetSection) // Override

    const section = createSection('TestSection', {
      base_sections: [baseSection],
      quantities: [childQuantity],
      sub_sections: [childSubSection],
    })

    fillSection(section)

    expect(section.all_base_sections).toEqual([baseSection])
    expect(section.all_quantities).toEqual({
      sameName: childQuantity, // Child should override parent
    })
    expect(section.all_quantities['sameName'].m_annotations).toEqual(
      childQuantity.m_annotations,
    ) // Ensure child quantity is used
    expect(section.all_sub_sections).toEqual({
      sameSubName: childSubSection, // Child should override parent
    })
    expect(section.all_properties).toEqual({
      sameName: childQuantity,
      sameSubName: childSubSection,
    })
  })

  it('handles child properties overriding farther ancestors', () => {
    const grandparentQuantity = createQuantity('sameName')
    grandparentQuantity.m_annotations = {eln: [{label: 'Grandparent Quantity'}]}
    const parentQuantity = createQuantity('sameName')
    parentQuantity.m_annotations = {eln: [{label: 'Parent Quantity'}]}

    const targetSection = createSection('Target')
    const grandparentSubSection = createSubSection('sameSubName', targetSection)
    const parentSubSection = createSubSection('sameSubName', targetSection)

    const grandparentSection = createSection('GrandparentSection', {
      quantities: [grandparentQuantity],
      sub_sections: [grandparentSubSection],
    })
    const parentSection = createSection('ParentSection', {
      base_sections: [grandparentSection],
      quantities: [parentQuantity],
      sub_sections: [parentSubSection],
    })
    const section = createSection('TestSection', {
      base_sections: [parentSection],
    })

    fillSection(section)

    expect(section.all_quantities.sameName.m_annotations).toEqual(
      parentQuantity.m_annotations,
    )
    expect(section.all_sub_sections.sameSubName).toEqual(parentSubSection)
  })

  it('handles multiple base sections', () => {
    const quantity1 = createQuantity('quantity1')
    const quantity2 = createQuantity('quantity2')
    const targetSection = createSection('Target')
    const subSection1 = createSubSection('subSection1', targetSection)
    const subSection2 = createSubSection('subSection2', targetSection)

    const baseSection1 = createSection('BaseSection1', {
      quantities: [quantity1],
      sub_sections: [subSection1],
    })

    const baseSection2 = createSection('BaseSection2', {
      quantities: [quantity2],
      sub_sections: [subSection2],
    })

    const section = createSection('TestSection', {
      base_sections: [baseSection1, baseSection2],
    })

    fillSection(section)

    expect(section.all_base_sections).toEqual([baseSection1, baseSection2])
    expect(section.all_quantities).toEqual({
      quantity1,
      quantity2,
    })
    expect(section.all_sub_sections).toEqual({
      subSection1,
      subSection2,
    })
    expect(section.all_properties).toEqual({
      quantity1,
      quantity2,
      subSection1,
      subSection2,
    })
  })

  it('handles empty quantities and sub_sections arrays', () => {
    const baseSection = createSection('BaseSection', {
      quantities: [],
      sub_sections: [],
    })

    const section = createSection('TestSection', {
      base_sections: [baseSection],
      quantities: [],
      sub_sections: [],
    })

    fillSection(section)

    expect(section.all_base_sections).toEqual([baseSection])
    expect(section.all_quantities).toEqual({})
    expect(section.all_sub_sections).toEqual({})
    expect(section.all_properties).toEqual({})
  })

  it('handles undefined quantities and sub_sections', () => {
    const baseSection = createSection('BaseSection')
    // @ts-expect-error quantities are not optional
    delete baseSection.quantities
    // @ts-expect-error subsections are not optional
    delete baseSection.sub_sections

    const section = createSection('TestSection', {
      base_sections: [baseSection],
    })
    // @ts-expect-error quantities are not optional
    delete section.quantities
    // @ts-expect-error subsections are not optional
    delete section.sub_sections

    fillSection(section)

    expect(section.all_base_sections).toEqual([baseSection])
    expect(section.all_quantities).toEqual({})
    expect(section.all_sub_sections).toEqual({})
    expect(section.all_properties).toEqual({})
  })
})

describe('getInheritingSections', () => {
  afterEach(() => {
    setGlobalMetainfoData({})
  })

  it('returns empty array for unknown identifier', () => {
    setGlobalMetainfoData({})
    expect(getInheritingSections('unknown@abc')).toEqual([])
  })

  it('finds direct inheritors', () => {
    setGlobalMetainfoData({
      'Base@1': {
        name: 'Base',
        base_sections: [],
        quantities: [],
        sub_sections: [],
      },
      'Child@2': {
        name: 'Child',
        base_sections: ['Base@1'],
        quantities: [],
        sub_sections: [],
      },
    })

    const result = getInheritingSections('Base@1')
    expect(result).toHaveLength(1)
    expect(result[0].name).toBe('Child')
  })

  it('finds indirect inheritors through an inheritance chain', () => {
    setGlobalMetainfoData({
      'GrandParent@1': {
        name: 'GrandParent',
        base_sections: [],
        quantities: [],
        sub_sections: [],
      },
      'Parent@2': {
        name: 'Parent',
        base_sections: ['GrandParent@1'],
        quantities: [],
        sub_sections: [],
      },
      'Child@3': {
        name: 'Child',
        base_sections: ['Parent@2'],
        quantities: [],
        sub_sections: [],
      },
    })

    const result = getInheritingSections('GrandParent@1')
    expect(result).toHaveLength(2)
    const names = result.map((s) => s.name).sort()
    expect(names).toEqual(['Child', 'Parent'])
  })

  it('does not include the base section itself', () => {
    setGlobalMetainfoData({
      'Base@1': {
        name: 'Base',
        base_sections: [],
        quantities: [],
        sub_sections: [],
      },
    })

    const result = getInheritingSections('Base@1')
    expect(result).toHaveLength(0)
  })

  it('does not include unrelated sections', () => {
    setGlobalMetainfoData({
      'Base@1': {
        name: 'Base',
        base_sections: [],
        quantities: [],
        sub_sections: [],
      },
      'Unrelated@2': {
        name: 'Unrelated',
        base_sections: [],
        quantities: [],
        sub_sections: [],
      },
      'Child@3': {
        name: 'Child',
        base_sections: ['Base@1'],
        quantities: [],
        sub_sections: [],
      },
    })

    const result = getInheritingSections('Base@1')
    expect(result).toHaveLength(1)
    expect(result[0].name).toBe('Child')
  })

  it('handles diamond inheritance without duplicates', () => {
    setGlobalMetainfoData({
      'Base@1': {
        name: 'Base',
        base_sections: [],
        quantities: [],
        sub_sections: [],
      },
      'Left@2': {
        name: 'Left',
        base_sections: ['Base@1'],
        quantities: [],
        sub_sections: [],
      },
      'Right@3': {
        name: 'Right',
        base_sections: ['Base@1'],
        quantities: [],
        sub_sections: [],
      },
      'Diamond@4': {
        name: 'Diamond',
        base_sections: ['Left@2', 'Right@3'],
        quantities: [],
        sub_sections: [],
      },
    })

    const result = getInheritingSections('Base@1')
    expect(result).toHaveLength(3)
    const names = result.map((s) => s.name).sort()
    expect(names).toEqual(['Diamond', 'Left', 'Right'])
  })

  it('accepts a Section object as input', () => {
    setGlobalMetainfoData({
      'Base@1': {
        name: 'Base',
        base_sections: [],
        quantities: [],
        sub_sections: [],
      },
      'Child@2': {
        name: 'Child',
        base_sections: ['Base@1'],
        quantities: [],
        sub_sections: [],
      },
    })

    const baseSection = globalMetainfo.resolveSectionDef('Base@1')
    const result = getInheritingSections(baseSection)
    expect(result).toHaveLength(1)
    expect(result[0].name).toBe('Child')
  })

  it('uses cached metainfo scopes for custom inheritors', () => {
    setGlobalMetainfoData({
      'Base@1': {
        name: 'Base',
        base_sections: [],
        quantities: [],
        sub_sections: [],
      },
    })
    cacheMetainfoScope('custom-schema', {
      entries: {
        schemaEntry: {
          archive: {
            definitions: {
              section_definitions: [
                {
                  name: 'UploadedChild',
                  base_sections: ['Base@1'],
                  quantities: [],
                  sub_sections: [],
                },
              ],
            },
          },
        },
      },
    })

    const scopedMetainfo = createMetainfoForResponse({})
    const result = getInheritingSections('Base@1', scopedMetainfo)

    expect(result.map((section) => section.name)).toEqual(['UploadedChild'])
  })

  it('uses cached metainfo scopes by default', () => {
    setGlobalMetainfoData({
      'Base@1': {
        name: 'Base',
        base_sections: [],
        quantities: [],
        sub_sections: [],
      },
    })
    cacheMetainfoScope('custom-schema', {
      entries: {
        schemaEntry: {
          archive: {
            definitions: {
              section_definitions: [
                {
                  name: 'UploadedChild',
                  definition_id: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
                  base_sections: ['Base@1'],
                  quantities: [],
                  sub_sections: [],
                },
              ],
            },
          },
        },
      },
    })

    expect(
      getSectionDefinition('aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa').name,
    ).toBe('UploadedChild')
    expect(
      getInheritingSections('Base@1').map((section) => section.name),
    ).toEqual(['UploadedChild'])
  })
})

describe('collectSections', () => {
  it('walks a metainfo once and reuses that list', () => {
    const metainfo = new Metainfo({
      'Base@1': {
        name: 'Base',
        base_sections: [],
        quantities: [],
        sub_sections: [],
      },
    })

    const first = collectSections(metainfo)
    expect(collectSections(metainfo)).toBe(first)

    metainfo.cacheVersion += 1
    expect(collectSections(metainfo)).not.toBe(first)
  })

  it('reuses the active metainfo when schema scopes are merged', () => {
    setGlobalMetainfoData({
      'Base@1': {
        name: 'Base',
        base_sections: [],
        quantities: [],
        sub_sections: [],
      },
    })
    cacheMetainfoScope('custom-schema', {
      'Child@1': {
        name: 'Child',
        base_sections: ['Base@1'],
        quantities: [],
        sub_sections: [],
      },
    })

    const active = getActiveMetainfo()
    expect(getActiveMetainfo()).toBe(active)

    const sections = collectSections(active)
    expect(collectSections(getActiveMetainfo())).toBe(sections)
    expect(sections.map((section) => section.name)).toContain('Child')

    cacheMetainfoScope('another-schema', {
      'Other@1': {
        name: 'Other',
        base_sections: [],
        quantities: [],
        sub_sections: [],
      },
    })
    expect(getActiveMetainfo()).not.toBe(active)
    expect(
      collectSections(getActiveMetainfo()).map((section) => section.name),
    ).toContain('Other')
  })
})

describe('getEntrySchemaSections', () => {
  afterEach(() => {
    setGlobalMetainfoData({})
  })

  it('returns enabled sections that inherit from EntryData', () => {
    setGlobalMetainfoData({
      EntryData: {
        name: 'EntryData',
        base_sections: [],
        quantities: [],
        sub_sections: [],
      },
      EnabledSchema: {
        name: 'EnabledSchema',
        m_annotations: {schema: [{label: 'Enabled'}]},
        base_sections: ['EntryData'],
        quantities: [],
        sub_sections: [],
      },
      DisabledSchema: {
        name: 'DisabledSchema',
        m_annotations: {schema: [{enabled: false}]},
        base_sections: ['EntryData'],
        quantities: [],
        sub_sections: [],
      },
      OtherSection: {
        name: 'OtherSection',
        base_sections: [],
        quantities: [],
        sub_sections: [],
      },
    })

    expect(getEntrySchemaSections().map((section) => section.name)).toEqual([
      'EnabledSchema',
    ])
  })
})

describe('getEntrySchemaCategory', () => {
  afterEach(() => {
    setGlobalMetainfoData({})
  })

  function setCategoryMetainfo() {
    setGlobalMetainfoData({
      'nomad.datamodel.data.EntryData': {
        name: 'EntryData',
        base_sections: [],
        quantities: [],
        sub_sections: [],
      },
      'nomad.datamodel.data.EntryDataCategory': {
        name: 'EntryDataCategory',
        categories: [],
      },
      'nomad.datamodel.data.BasicElnCategory': {
        name: 'BasicElnCategory',
        label: 'Basic ELN',
        categories: ['nomad.datamodel.data.EntryDataCategory'],
      },
      BasicEln: {
        name: 'BasicEln',
        label: 'Basic ELN',
        m_annotations: {schema: [{label: 'Basic notebook'}]},
        base_sections: ['nomad.datamodel.data.EntryData'],
        categories: ['nomad.datamodel.data.BasicElnCategory'],
        quantities: [],
        sub_sections: [],
      },
      InheritedEln: {
        name: 'InheritedEln',
        base_sections: ['BasicEln'],
        quantities: [],
        sub_sections: [],
      },
      UncategorizedSchema: {
        name: 'UncategorizedSchema',
        base_sections: ['nomad.datamodel.data.EntryData'],
        quantities: [],
        sub_sections: [],
      },
    })
  }

  it('resolves the EntryDataCategory child and its display label', () => {
    setCategoryMetainfo()
    const section = getSectionDefinition('BasicEln')
    expect(getEntrySchemaCategory(section)).toEqual({
      id: 'BasicElnCategory',
      label: 'Basic ELN',
    })
    expect(getSchemaLabel(section)).toBe('Basic notebook')
  })

  it('inherits the category from a base section', () => {
    setCategoryMetainfo()
    expect(
      getEntrySchemaCategory(getSectionDefinition('InheritedEln')),
    ).toEqual({
      id: 'BasicElnCategory',
      label: 'Basic ELN',
    })
  })

  it('falls back to Other when no entry-data category is present', () => {
    setCategoryMetainfo()
    expect(
      getEntrySchemaCategory(getSectionDefinition('UncategorizedSchema')),
    ).toEqual({id: 'Other', label: 'Other'})
  })
})

describe('getSectionLabel', () => {
  const createSection = (section: Partial<Section>) =>
    ({name: 'BS_ChemicalReference', ...section}) as Section

  it.each([
    ['the class name', {}, 'BS_ChemicalReference'],
    ['the definition label', {label: 'Definition'}, 'Definition'],
    [
      'the ELN annotation label',
      {label: 'Definition', m_annotations: {eln: [{label: 'Chemical'}]}},
      'Chemical',
    ],
    [
      'the display annotation label',
      {
        m_annotations: {
          display: [{label: 'Display'}],
          eln: [{label: 'Chemical'}],
        },
      },
      'Display',
    ],
  ])('uses %s', (_, section, expected) => {
    expect(getSectionLabel(createSection(section))).toBe(expected)
  })
})

describe('compareEntrySchemaCategoryIds', () => {
  it('orders known ELN categories before custom ones and Other last', () => {
    const ids = [
      'Other',
      'PluginCategory',
      'UseCaseElnCategory',
      'BasicElnCategory',
    ]
    expect(ids.sort(compareEntrySchemaCategoryIds)).toEqual([
      'BasicElnCategory',
      'UseCaseElnCategory',
      'PluginCategory',
      'Other',
    ])
  })
})
