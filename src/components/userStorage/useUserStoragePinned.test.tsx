import {act, renderHook} from '@testing-library/react'
import {ReactNode} from 'react'

import {UserStorageProvider} from './UserStorageProvider'
import {MockAuthProvider, TEST_STORAGE_KEY} from './testUtils'
import {PinnedPage, useUserStoragePinned} from './useUserStoragePinned'

function wrapper({children}: {children: ReactNode}) {
  return (
    <MockAuthProvider>
      <UserStorageProvider>{children}</UserStorageProvider>
    </MockAuthProvider>
  )
}

function makePinnedPage(id: string): PinnedPage {
  return {id, label: `Label ${id}`, path: `/path/${id}`}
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
    expect(result.current[3]).toBe(true)
  })

  it('adds an item when toggling unpinned id', () => {
    const {result} = renderHook(() => useUserStoragePinned('pinned'), {
      wrapper,
    })
    const item = makePinnedPage('item-1')
    act(() => result.current[1](item))
    expect(result.current[0]).toEqual([item])
  })

  it('removes an item when toggling already-pinned id', () => {
    const {result} = renderHook(() => useUserStoragePinned('pinned'), {
      wrapper,
    })
    const item = makePinnedPage('item-1')
    act(() => result.current[1](item))
    act(() => result.current[1](item))
    expect(result.current[0]).toEqual([])
  })

  it('toggles multiple items independently', () => {
    const {result} = renderHook(() => useUserStoragePinned('pinned'), {
      wrapper,
    })
    const a = makePinnedPage('a')
    const b = makePinnedPage('b')
    const c = makePinnedPage('c')
    act(() => result.current[1](a))
    act(() => result.current[1](b))
    act(() => result.current[1](c))
    expect(result.current[0]).toEqual([a, b, c])

    act(() => result.current[1](b))
    expect(result.current[0]).toEqual([a, c])
  })

  it('persists to localStorage under a per-user key', () => {
    const {result} = renderHook(() => useUserStoragePinned('pinned'), {
      wrapper,
    })
    const item = makePinnedPage('x')
    act(() => result.current[1](item))
    const stored = JSON.parse(localStorage.getItem(TEST_STORAGE_KEY) || '{}')
    expect(stored.pinned).toEqual([item])
  })

  it('removeById drops the matching item and leaves the rest', () => {
    const {result} = renderHook(() => useUserStoragePinned('pinned'), {
      wrapper,
    })
    const a = makePinnedPage('a')
    const b = makePinnedPage('b')
    act(() => result.current[1](a))
    act(() => result.current[1](b))
    act(() => result.current[4]('a'))
    expect(result.current[0]).toEqual([b])
  })

  it('removeById is a no-op when the id is not pinned', () => {
    const {result} = renderHook(() => useUserStoragePinned('pinned'), {
      wrapper,
    })
    const item = makePinnedPage('item-1')
    act(() => result.current[1](item))
    act(() => result.current[4]('missing'))
    expect(result.current[0]).toEqual([item])
  })

  it('returns disabled state and ignores toggles when not signed in', () => {
    function unauthenticatedWrapper({children}: {children: ReactNode}) {
      return <UserStorageProvider>{children}</UserStorageProvider>
    }

    const {result} = renderHook(() => useUserStoragePinned('pinned'), {
      wrapper: unauthenticatedWrapper,
    })
    expect(result.current[0]).toEqual([])
    expect(result.current[3]).toBe(false)

    act(() => result.current[1](makePinnedPage('x')))
    expect(result.current[0]).toEqual([])
    expect(localStorage.length).toBe(0)
  })
})
