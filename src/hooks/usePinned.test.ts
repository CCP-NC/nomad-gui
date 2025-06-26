import {act, renderHook} from '@testing-library/react'

import usePinned from './usePinned'

describe('usePinned', () => {
  beforeEach(() => {
    // Assuming usePinned uses localStorage, clear it before each test
    localStorage.clear()
  })
  it('starts empty', () => {
    const {result} = renderHook(() => usePinned('items'))
    expect(result.current[0]).toEqual([])
  })
  it('adds item on first toggle, removes on second toggle', () => {
    const {result} = renderHook(() => usePinned('items'))
    act(() => result.current[1]('item1'))
    expect(result.current[0]).toEqual(['item1'])
    act(() => result.current[1]('item1'))
    expect(result.current[0]).toEqual([])
  })
  it('toggles one item without affecting another', () => {
    const {result} = renderHook(() => usePinned('items'))
    act(() => result.current[1]('item1'))
    act(() => result.current[1]('item2'))
    expect(result.current[0]).toEqual(['item1', 'item2'])
    act(() => result.current[1]('item1'))
    expect(result.current[0]).toEqual(['item2'])
  })
  it('two namespaces do not interfere', () => {
    const {result: result1} = renderHook(() => usePinned('items1'))
    const {result: result2} = renderHook(() => usePinned('items2'))

    act(() => result1.current[1]('item1'))
    expect(result1.current[0]).toEqual(['item1'])
    expect(result2.current[0]).toEqual([])

    act(() => result2.current[1]('item2'))
    expect(result1.current[0]).toEqual(['item1'])
    expect(result2.current[0]).toEqual(['item2'])

    act(() => result1.current[1]('item1'))
    expect(result1.current[0]).toEqual([])
    expect(result2.current[0]).toEqual(['item2'])
  })
})
