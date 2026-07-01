import {renderHook} from '@testing-library/react'
import {describe, expect, it, vi} from 'vitest'

import {compileLayout, evaluateQuery} from '../components/editor/utils'
import {useEntryLayouts} from './useLayout'

vi.mock('../config', () => ({
  default: {ui: {entry: {server_layouts: true}}},
}))

vi.mock('../components/editor/utils', () => ({
  compileLayout: vi.fn(),
  evaluateQuery: vi.fn(),
}))

describe('useEntryLayouts', () => {
  it('uses server-compiled layouts without matching or compiling in the client', () => {
    const compiledLayout = {
      id: 'default',
      label: 'Default',
      priority: 0,
      overview: {type: 'container', children: []},
    }

    const {result} = renderHook(() =>
      useEntryLayouts({matching_layouts: [compiledLayout]} as never),
    )

    expect(result.current.matchingLayouts).toEqual([compiledLayout])
    expect(compileLayout).not.toHaveBeenCalled()
    expect(evaluateQuery).not.toHaveBeenCalled()
  })
})
