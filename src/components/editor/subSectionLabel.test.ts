import {describe, expect, it} from 'vitest'

import {MSectionResponse} from '../../models/graphResponseModels'
import {Section, quantityMDef} from '../../utils/metainfo'
import {getSubSectionLabel} from './subSectionLabel'

describe('getSubSectionLabel', () => {
  it('uses the label quantity', () => {
    const sectionDef = {
      name: 'Sample',
      more: {label_quantity: 'title'},
      all_properties: {},
    } as unknown as Section
    expect(
      getSubSectionLabel(
        {title: 'Sample A'} as unknown as MSectionResponse,
        sectionDef,
      ),
    ).toBe('Sample A')
  })

  it.each([
    [
      'definitions from the API',
      {
        m_def: 'nomad.datamodel.metainfo.basesections.v1.BaseSection.name@hash',
        m_type: 'quantity',
      },
    ],
    ['quantity definitions', {m_def: quantityMDef}],
  ])('falls back to a name quantity in %s', (_, nameProperty) => {
    const sectionDef = {
      name: 'Sample',
      all_properties: {name: {name: 'name', ...nameProperty}},
    } as unknown as Section
    expect(
      getSubSectionLabel(
        {name: 'Sample A'} as unknown as MSectionResponse,
        sectionDef,
      ),
    ).toBe('Sample A')
  })

  it('does not use a sub section called name', () => {
    const sectionDef = {
      name: 'Sample',
      all_properties: {name: {name: 'name', m_type: 'sub_section'}},
    } as unknown as Section
    const subSection = {name: 'Sample A'} as unknown as MSectionResponse
    expect(getSubSectionLabel(subSection, sectionDef)).toBeUndefined()
  })

  it('does not fall back to the definition name', () => {
    const sectionDef = {
      name: 'Sample',
      more: {label_quantity: 'title'},
      all_properties: {},
    } as unknown as Section
    expect(
      getSubSectionLabel(
        {title: ''} as unknown as MSectionResponse,
        sectionDef,
      ),
    ).toBeUndefined()
  })
})
