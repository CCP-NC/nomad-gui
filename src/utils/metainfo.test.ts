import {vi} from 'vitest'

import {MSectionResponse} from '../models/graphResponseModels'
import {
  Metainfo,
  Quantity,
  Section,
  SubSection,
  fillSection,
  quantityMDef,
  removeInternalRefs,
  resolveAllMDefs,
  subSectionMDef,
} from './metainfo'
import {JSONObject} from './types'

describe('resolveSectionDef', () => {
  const apiResponse = (section: JSONObject & {name: string}) => ({
    metainfo: {
      'my.package': {
        section_definitions: {
          [section.name]: section,
          0: section,
        },
      },
    },
  })

  it('gets a section from the API response with name as key', () => {
    const metainfo = new Metainfo(
      apiResponse({
        m_def: {
          m_def: 'metainfo/metainfo/section_definitions/Section',
        },
        name: 'MySection',
      }),
    )
    const section = metainfo.resolveSectionDef(
      'metainfo/my.package/section_definitions/MySection',
    )
    expect(section).toHaveProperty('name', 'MySection')
  })

  it('gets a section from the API response with index as key', () => {
    const metainfo = new Metainfo(
      apiResponse({
        m_def: {
          m_def: 'metainfo/metainfo/section_definitions/0',
        },
        name: 'MySection',
      }),
    )
    const section = metainfo.resolveSectionDef(
      'metainfo/my.package/section_definitions/0',
    )
    expect(section).toHaveProperty('name', 'MySection')
  })

  it('resolves base sections', () => {
    const m_def = 'metainfo/my.package/section_definitions/MySection'
    const metainfo = new Metainfo(
      apiResponse({
        name: 'MySection',
        base_sections: [m_def],
      }),
    )
    const section = metainfo.resolveSectionDef(m_def)
    expect(section.name).toBe('MySection')
    expect(section.base_sections).toEqual([section])
    expect(section.all_base_sections).toEqual([section])
  })

  it('resolves references', () => {
    const m_def = 'metainfo/my.package/section_definitions/MySection'
    const quantity = {
      m_def: {
        m_def: 'metainfo/metainfo/section_definitions/Quantity',
      },
      name: 'myReference',
      type: {
        type_kind: 'reference',
        type_data: m_def,
      },
    }
    const metainfo = new Metainfo(
      apiResponse({
        m_def: {
          m_def: 'metainfo/metainfo/section_definitions/Section',
        },
        name: 'MySection',
        quantities: [quantity],
        all_quantities: {myReference: quantity},
        all_properties: {myReference: quantity},
      }),
    )
    const section = metainfo.resolveSectionDef(m_def)
    expect(section.name).toBe('MySection')
    expect(section.quantities[0].type).toHaveProperty('type_kind', 'reference')
    expect(section.quantities[0].type).toHaveProperty('type_data', section)
    expect(section.all_quantities).toHaveProperty(
      'myReference',
      section.quantities[0],
    )
    expect(section.all_properties).toHaveProperty(
      'myReference',
      section.quantities[0],
    )
  })

  it('resolves sub sections', () => {
    const m_def = 'metainfo/my.package/section_definitions/MySection'
    const subSection = {
      m_def: {
        m_def: 'metainfo/metainfo/section_definitions/SubSection',
      },
      name: 'mySubSection',
      sub_section: m_def,
    }
    const metainfo = new Metainfo(
      apiResponse({
        m_def: {
          m_def: 'metainfo/metainfo/section_definitions/Section',
        },
        name: 'MySection',
        sub_sections: [subSection],
        all_sub_sections: {mySubSection: subSection},
        all_properties: {mySubSection: subSection},
      }),
    )
    const section = metainfo.resolveSectionDef(m_def)
    expect(section.name).toBe('MySection')
    expect(section.sub_sections[0].sub_section).toBe(section)
    expect(section.all_sub_sections).toHaveProperty(
      'mySubSection',
      section.sub_sections[0],
    )
    expect(section.all_properties).toHaveProperty(
      'mySubSection',
      section.sub_sections[0],
    )
  })

  it('adds basic derived properties if they are not present in the API', () => {
    const m_def = 'metainfo/my.package/section_definitions/MySection'
    const quantity = {
      m_def: {
        m_def: 'metainfo/metainfo/section_definitions/Quantity',
      },
      name: 'myQuantity',
      type: {
        type_kind: 'Python',
        type_data: 'str',
      },
    }
    const subSection = {
      m_def: {
        m_def: 'metainfo/metainfo/section_definitions/SubSection',
      },
      name: 'mySubSection',
      sub_section: 'metainfo/my.package/section_definitions/MySection',
    }
    const metainfo = new Metainfo(
      apiResponse({
        m_def: {
          m_def: 'metainfo/metainfo/section_definitions/Section',
        },
        base_sections: ['metainfo/my.package/section_definitions/MySection'],
        name: 'MySection',
        quantities: [quantity],
        sub_sections: [subSection],
      }),
    )
    const section = metainfo.resolveSectionDef(m_def)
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
    function createMDef(m_def: string) {
      return {m_def}
    }

    const data: JSONObject = {
      m_def: createMDef('root'),
      child_with_m_def: {
        m_def: createMDef('child_with_m_def'),
        child: {
          m_def: createMDef('child_with_mdef/child'),
        },
      },
      child_without_m_def: {
        child_child: {
          m_def: createMDef('child_without_m_def/child'),
        },
      },
      array: [
        {
          m_def: createMDef('array/0'),
        },
        {
          m_def: createMDef('array/1'),
          child: {
            m_def: createMDef('array/1/child'),
          },
        },
        {
          child: {
            m_def: createMDef('array/2/child'),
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
    m_ref: `metainfo/test/section_definitions/${name}`,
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
