import {describe, expect, it} from 'vitest'

import {mergeRequiredWithColumns} from './SearchContext'

describe('mergeRequiredWithColumns', () => {
  it('adds the source quantities for visible and selectable columns', () => {
    expect(
      mergeRequiredWithColumns(
        {include: ['entry_id', 'existing']},
        [
          {search_quantity: 'entry_id', selected: true},
          {search_quantity: 'results.material.elements', selected: false},
          {
            search_quantity: 'repeated_section[*].value',
            selected: false,
          },
          {search_quantity: 'authors', selected: false},
        ],
        {
          authors: {dtype: 'unknown'},
        },
      ),
    ).toEqual({
      include: [
        'entry_id',
        'existing',
        'results.material.elements',
        'repeated_section.value',
        'authors',
        'authors.*',
      ],
    })
  })

  it('leaves exclude-only requirements unchanged', () => {
    const required = {exclude: ['quantities', 'sections', 'files']}

    expect(
      mergeRequiredWithColumns(required, [
        {search_quantity: 'results.material.elements', selected: true},
      ]),
    ).toBe(required)
  })
})
