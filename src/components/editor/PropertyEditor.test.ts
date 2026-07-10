import {describe, expect, it} from 'vitest'

import {getLabel, getPropertyLabel} from './PropertyEditor'

describe('PropertyEditor labels', () => {
  it('prefers annotation labels in default view', () => {
    expect(
      getPropertyLabel('band_gap', {
        name: 'band_gap',
        m_annotations: {display: [{label: 'Band gap'}]},
      }),
    ).toBe('Band gap')
  })

  it('returns raw property names in technical view', () => {
    expect(
      getPropertyLabel(
        'band_gap',
        {
          name: 'band_gap',
          m_annotations: {display: [{label: 'Band gap'}]},
        },
        true,
      ),
    ).toBe('band_gap')
  })

  it('uses layout technical view when resolving labels', () => {
    expect(
      getLabel({
        type: 'quantity',
        property: 'band_gap',
        technicalView: true,
      }),
    ).toBe('band_gap')
  })
})
