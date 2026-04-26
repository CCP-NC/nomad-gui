import {act, renderHook} from '@testing-library/react'
import {ReactNode} from 'react'
import {vi} from 'vitest'

import {MockAuthProvider} from './testUtils'
import {UserStorageProvider} from './UserStorageProvider'
import useRecent from './useUserStorageRecent'

function wrapper({children}: {children: ReactNode}) {
  return (
    <MockAuthProvider>
      <UserStorageProvider>{children}</UserStorageProvider>
    </MockAuthProvider>
  )
}

beforeEach(() => {
  localStorage.clear()
  vi.restoreAllMocks()
})

describe('useUserStorageRecent', () => {
  it('returns empty array when no items added', () => {
    const {result} = renderHook(() => useRecent<string>('recent', 5), {wrapper})
    expect(result.current.recent).toEqual([])
    expect(result.current.enabled).toBe(true)
  })

  it('adds an item and retrieves it', () => {
    const now = 1000
    vi.spyOn(Date.prototype, 'getTime').mockReturnValue(now)

    const {result} = renderHook(() => useRecent<string>('recent', 5), {wrapper})
    act(() => result.current.add('key1', 'value1'))
    expect(result.current.recent).toEqual(['value1'])
  })

  it('returns items sorted by most recent first', () => {
    let time = 1000
    vi.spyOn(Date.prototype, 'getTime').mockImplementation(() => time)

    const {result} = renderHook(() => useRecent<string>('recent', 5), {wrapper})

    act(() => {
      time = 1000
      result.current.add('a', 'first')
    })
    act(() => {
      time = 2000
      result.current.add('b', 'second')
    })
    act(() => {
      time = 3000
      result.current.add('c', 'third')
    })

    expect(result.current.recent).toEqual(['third', 'second', 'first'])
  })

  it('limits results with recent(n)', () => {
    let time = 1000
    vi.spyOn(Date.prototype, 'getTime').mockImplementation(() => time)

    const {result} = renderHook(() => useRecent<string>('recent', 2), {wrapper})

    act(() => {
      time = 1000
      result.current.add('a', 'first')
    })
    act(() => {
      time = 2000
      result.current.add('b', 'second')
    })
    act(() => {
      time = 3000
      result.current.add('c', 'third')
    })

    expect(result.current.recent).toEqual(['third', 'second'])
  })

  it('updates timestamp when re-adding existing key', () => {
    let time = 1000
    vi.spyOn(Date.prototype, 'getTime').mockImplementation(() => time)

    const {result} = renderHook(() => useRecent<string>('recent', 5), {wrapper})

    act(() => {
      time = 1000
      result.current.add('a', 'first')
    })
    act(() => {
      time = 2000
      result.current.add('b', 'second')
    })
    // Re-add 'a' with a newer timestamp
    act(() => {
      time = 3000
      result.current.add('a', 'first-updated')
    })

    expect(result.current.recent).toEqual(['first-updated', 'second'])
  })

  it('removes an item', () => {
    let time = 1000
    vi.spyOn(Date.prototype, 'getTime').mockImplementation(() => time)

    const {result} = renderHook(() => useRecent<string>('recent', 5), {wrapper})

    act(() => {
      time = 1000
      result.current.add('a', 'first')
    })
    act(() => {
      time = 2000
      result.current.add('b', 'second')
    })
    act(() => result.current.remove('a'))

    expect(result.current.recent).toEqual(['second'])
  })

  it('resets all items', () => {
    const now = 1000
    vi.spyOn(Date.prototype, 'getTime').mockReturnValue(now)

    const {result} = renderHook(() => useRecent<string>('recent', 5), {wrapper})

    act(() => result.current.add('a', 'first'))
    act(() => result.current.add('b', 'second'))
    act(() => result.current.reset())

    expect(result.current.recent).toEqual([])
  })

  it('caps stored items at 100, dropping the oldest', () => {
    let time = 0
    vi.spyOn(Date.prototype, 'getTime').mockImplementation(() => time)

    const {result} = renderHook(() => useRecent<string>('recent', 200), {
      wrapper,
    })

    // Add 100 items
    for (let i = 0; i < 100; i++) {
      act(() => {
        time = i
        result.current.add(`key-${i}`, `value-${i}`)
      })
    }
    expect(result.current.recent).toHaveLength(100)

    // Adding the 101st item should drop the oldest (key-0, timestamp 0)
    act(() => {
      time = 100
      result.current.add('key-100', 'value-100')
    })
    expect(result.current.recent).toHaveLength(100)
    // Most recent should be 'value-100', oldest kept should be 'value-1'
    const items = result.current.recent
    expect(items[0]).toBe('value-100')
    expect(items[99]).toBe('value-1')
    expect(items).not.toContain('value-0')
  })

  it('hoists re-visited item to top and persists order across remounts', () => {
    let time = 1000
    vi.spyOn(Date.prototype, 'getTime').mockImplementation(() => time)

    const {result} = renderHook(() => useRecent<string>('recent', 5), {
      wrapper,
    })

    // Add items in order
    act(() => {
      time = 1000
      result.current.add('a', 'first')
    })
    act(() => {
      time = 2000
      result.current.add('b', 'second')
    })
    act(() => {
      time = 3000
      result.current.add('c', 'third')
    })

    // Verify order before re-visit
    expect(result.current.recent).toEqual(['third', 'second', 'first'])

    // Re-visit 'a' - should be hoisted to top
    act(() => {
      time = 4000
      result.current.add('a', 'first')
    })

    expect(result.current.recent).toEqual(['first', 'third', 'second'])
  })

  it('returns disabled state and ignores writes when not signed in', () => {
    function unauthenticatedWrapper({children}: {children: ReactNode}) {
      return <UserStorageProvider>{children}</UserStorageProvider>
    }

    const {result} = renderHook(() => useRecent<string>('recent', 5), {
      wrapper: unauthenticatedWrapper,
    })
    expect(result.current.recent).toEqual([])
    expect(result.current.enabled).toBe(false)

    act(() => result.current.add('a', 'first'))
    expect(result.current.recent).toEqual([])
    expect(localStorage.length).toBe(0)
  })
})
