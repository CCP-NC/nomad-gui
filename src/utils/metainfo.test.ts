import {Metainfo} from './metainfo'
import {JSONObject} from './types'

describe('resolveSectionDef', () => {
  const apiResponse = (section: JSONObject & {name: string}) => ({
    metainfo: {
      'my.package': {
        section_definitions: {
          [section.name]: section,
        },
      },
    },
  })

  it('gets a section from the API response', () => {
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

  it('resolves base sections', () => {
    const m_def = 'metainfo/my.package/section_definitions/MySection'
    const metainfo = new Metainfo(
      apiResponse({
        name: 'MySection',
        base_sections: [m_def],
        all_base_sections: [m_def, m_def],
      }),
    )
    const section = metainfo.resolveSectionDef(m_def)
    expect(section.name).toBe('MySection')
    expect(section.base_sections).toEqual([section])
    expect(section.all_base_sections).toEqual([section, section])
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
})
