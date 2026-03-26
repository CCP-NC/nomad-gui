import {act, renderHook} from '@testing-library/react'
import {ReactNode} from 'react'

import {UserStorageProvider} from './UserStorageProvider'
import {useUserStoragePinned} from './useUserStoragePinned'

function wrapper({children}: {children: ReactNode}) {
  return <UserStorageProvider>{children}</UserStorageProvider>
}

beforeEach(() => {
  localStorage.clear()
})

describe('useUserStoragePinned', () => {
  it('returns empty array when nothing is pinned', () => {
    const {result} = renderHook(() => useUserStoragePinned('pinned'), {
      wrapper,
    })
    expect(result.current[0]).toEqual([])
  })

  it('adds an item when toggling unpinned id', () => {
    const {result} = renderHook(() => useUserStoragePinned('pinned'), {
      wrapper,
    })
    act(() => result.current[1]('item-1'))
    expect(result.current[0]).toEqual(['item-1'])
  })

  it('removes an item when toggling already-pinned id', () => {
    const {result} = renderHook(() => useUserStoragePinned('pinned'), {
      wrapper,
    })
    act(() => result.current[1]('item-1'))
    act(() => result.current[1]('item-1'))
    expect(result.current[0]).toEqual([])
  })

  it('toggles multiple items independently', () => {
    const {result} = renderHook(() => useUserStoragePinned('pinned'), {
      wrapper,
    })
    act(() => result.current[1]('a'))
    act(() => result.current[1]('b'))
    act(() => result.current[1]('c'))
    expect(result.current[0]).toEqual(['a', 'b', 'c'])

    act(() => result.current[1]('b'))
    expect(result.current[0]).toEqual(['a', 'c'])
  })

  it('persists to localStorage', () => {
    const {result} = renderHook(() => useUserStoragePinned('pinned'), {
      wrapper,
    })
    act(() => result.current[1]('x'))
    const stored = JSON.parse(
      localStorage.getItem('nomad-user-storage') || '{}',
    )
    expect(stored.pinned).toEqual(['x'])
  })
})
