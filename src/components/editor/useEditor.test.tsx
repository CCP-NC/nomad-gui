import {renderHook} from '@testing-library/react'

import {SubSection} from './SubSectionEditor'
import useEditor, {calculateRequestFromLayout} from './useEditor'

describe('calculateRequestFromLayout', async () => {
  it('adds quantities', () => {
    const request = {}
    calculateRequestFromLayout(
      {
        type: 'quantity',
        quantity: 'test_quantity',
      },
      request,
    )
    expect(request).toEqual({test_quantity: '*'})
  })
  it('adds nested quantities', () => {
    const request = {}
    calculateRequestFromLayout(
      {
        type: 'container',
        children: [
          {
            type: 'quantity',
            quantity: 'nested.test_quantity1',
          },
          {
            type: 'quantity',
            quantity: 'nested.test_quantity2',
          },
        ],
      },
      request,
    )
    expect(request).toEqual({
      nested: {test_quantity1: '*', test_quantity2: '*'},
    })
  })
  it('adds subsections', () => {
    const request = {}
    calculateRequestFromLayout(
      {
        type: 'subSection',
        subSection: 'nested',
        repeats: false,
        layout: {
          type: 'container',
          children: [
            {
              type: 'quantity',
              quantity: 'test_quantity',
            },
          ],
        },
      } as SubSection,
      request,
    )
    expect(request).toEqual({nested: {test_quantity: '*'}})
  })
  it('adds repeating subsections', () => {
    const request = {}
    calculateRequestFromLayout(
      {
        type: 'subSection',
        subSection: 'nested',
        repeats: true,
        layout: {
          type: 'container',
          children: [
            {
              type: 'quantity',
              quantity: 'test_quantity',
            },
          ],
        },
      } as SubSection,
      request,
    )
    expect(request).toEqual({nested: {'*': {test_quantity: '*'}}})
  })
})

describe('useEditor', async () => {
  it('renders the hook with default value', () => {
    const {result} = renderHook(() => useEditor())
    expect(result.current.changes).toEqual([])
  })
})
