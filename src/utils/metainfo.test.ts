import {vi} from 'vitest'

import {MSectionResponse} from '../models/graphResponseModels'
import {
  Metainfo,
  Quantity,
  Section,
  SubSection,
  buildLatestAliases,
  fillSection,
  getInheritingSections,
  globalMetainfo,
  quantityMDef,
  removeInternalRefs,
  resolveAllMDefs,
  sectionMDef,
  subSectionMDef,
} from './metainfo'
import {JSONObject} from './types'

describe('resolveSectionDef', () => {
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
    const targetSection = createSection('Target')
    const baseSubSection = createSubSection('sameSubName', targetSection)

    const baseSection = createSection('BaseSection', {
      quantities: [baseQuantity],
      sub_sections: [baseSubSection],
    })

    const childQuantity = createQuantity('sameName') // Override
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
    expect(section.all_sub_sections).toEqual({
      sameSubName: childSubSection, // Child should override parent
    })
    expect(section.all_properties).toEqual({
      sameName: childQuantity,
      sameSubName: childSubSection,
    })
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
  function setGlobalMetainfoData(data: JSONObject) {
    globalMetainfo.data = data
    globalMetainfo.resolvedSections = {}
  }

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
})
