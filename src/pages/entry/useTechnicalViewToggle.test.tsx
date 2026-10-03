import {act, renderHook} from '@testing-library/react'
import {describe, expect, it, vi} from 'vitest'

import useTechnicalViewToggle from './useTechnicalViewToggle'

// signed out: no user storage
vi.mock('../../components/userStorage/useUserStorage', () => ({
  useUserStorage: () => [undefined, vi.fn(), vi.fn(), false],
}))

describe('useTechnicalViewToggle', () => {
  it('shares the toggle between components without user storage', () => {
    const section = renderHook(() => useTechnicalViewToggle())
    const tree = renderHook(() => useTechnicalViewToggle())
    expect(section.result.current.technicalView).toBe(false)
    expect(tree.result.current.technicalView).toBe(false)

    act(() => section.result.current.onTechnicalViewToggle())
    expect(section.result.current.technicalView).toBe(true)
    expect(tree.result.current.technicalView).toBe(true)

    act(() => tree.result.current.onTechnicalViewToggle())
    expect(section.result.current.technicalView).toBe(false)
    expect(tree.result.current.technicalView).toBe(false)
  })
})
