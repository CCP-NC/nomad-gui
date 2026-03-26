import {act, renderHook} from '@testing-library/react'
import {ReactNode} from 'react'

import {UserStorageProvider} from './UserStorageProvider'
import {Preferences} from './schema'
import {useUserStorage} from './useUserStorage'

function wrapper({children}: {children: ReactNode}) {
  return <UserStorageProvider>{children}</UserStorageProvider>
}

beforeEach(() => {
  localStorage.clear()
})

describe('useUserStorage', () => {
  it('returns undefined for unset key', () => {
    const {result} = renderHook(() => useUserStorage<string>('theme'), {
      wrapper,
    })
    expect(result.current[0]).toBeUndefined()
  })

  it('writes and reads a value', () => {
    const {result} = renderHook(() => useUserStorage<string>('theme'), {
      wrapper,
    })
    act(() => result.current[1]('dark'))
    expect(result.current[0]).toBe('dark')
  })

  it('supports nested dot-path access', () => {
    const {result} = renderHook(
      () => useUserStorage<string>('appearance.theme.name'),
      {wrapper},
    )
    act(() => result.current[1]('dark'))
    expect(result.current[0]).toBe('dark')
  })

  it('supports updater function', () => {
    const {result} = renderHook(() => useUserStorage<number>('counter'), {
      wrapper,
    })
    act(() => result.current[1](1))
    act(() => result.current[1]((prev) => (prev ?? 0) + 1))
    expect(result.current[0]).toBe(2)
  })

  it('resets a value', () => {
    const {result} = renderHook(() => useUserStorage<string>('theme'), {
      wrapper,
    })
    act(() => result.current[1]('dark'))
    expect(result.current[0]).toBe('dark')
    act(() => result.current[2]()) // reset
    expect(result.current[0]).toBeUndefined()
  })

  it('set persists to localStorage', () => {
    const {result} = renderHook(() => useUserStorage<string>('theme'), {
      wrapper,
    })
    act(() => result.current[1]('light'))
    expect(result.current[0]).toBe('light')
    const stored = JSON.parse(
      localStorage.getItem('nomad-user-storage') || '{}',
    )
    expect(stored.theme).toBe('light')
  })

  it('loads from localStorage on mount', () => {
    const prefs: Preferences = {'pinned-apps': ['a', 'b']}
    localStorage.setItem('nomad-user-storage', JSON.stringify(prefs))

    const {result} = renderHook(() => useUserStorage<string[]>('pinned-apps'), {
      wrapper,
    })
    expect(result.current[0]).toEqual(['a', 'b'])
  })

  it('different paths do not interfere', () => {
    const {result} = renderHook(
      () => ({
        globalVal: useUserStorage<string>('global.key'),
        projectVal: useUserStorage<string>('project.key'),
      }),
      {wrapper},
    )
    act(() => result.current.globalVal[1]('global-value'))
    act(() => result.current.projectVal[1]('project-value'))

    expect(result.current.globalVal[0]).toBe('global-value')
    expect(result.current.projectVal[0]).toBe('project-value')
  })
})
