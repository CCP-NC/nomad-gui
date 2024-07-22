import {renderHook} from '@testing-library/react'

import {SubSection} from './SubSectionEditor'
import useEditor, {
  calculateRequestFromLayout,
  defaultSubSectionRequest,
} from './useEditor'

describe('calculateRequestFromLayout', async () => {
  it('adds quantities', () => {
    const request = {}
    calculateRequestFromLayout(
      {
        type: 'quantity',
        property: 'test_quantity',
      },
      request,
    )
    expect(request).toEqual({...defaultSubSectionRequest, test_quantity: '*'})
  })
  it('adds nested quantities', () => {
    const request = {}
    calculateRequestFromLayout(
      {
        type: 'container',
        children: [
          {
            type: 'quantity',
            property: 'nested.test_quantity1',
          },
          {
            type: 'quantity',
            property: 'nested.test_quantity2',
          },
        ],
      },
      request,
    )
    expect(request).toEqual({
      ...defaultSubSectionRequest,
      nested: {
        ...defaultSubSectionRequest,
        test_quantity1: '*',
        test_quantity2: '*',
      },
    })
  })
  it.each([[false], [true]])('adds subsections with repeats=%s', (repeats) => {
    const request = {}
    calculateRequestFromLayout(
      {
        type: 'subSection',
        property: 'nested',
        repeats,
        layout: {
          type: 'container',
          children: [
            {
              type: 'quantity',
              property: 'test_quantity',
            },
          ],
        },
      } as SubSection,
      request,
    )
    expect(request).toEqual({
      ...defaultSubSectionRequest,
      nested: {...defaultSubSectionRequest, test_quantity: '*'},
    })
  })
})

describe('useEditor', async () => {
  it('renders the hook with default value', () => {
    const {result} = renderHook(() => useEditor())
    expect(result.current.changes).toEqual([])
  })
})
