import {act, renderHook} from '@testing-library/react'
import {vi} from 'vitest'

import * as metainfoUtils from '../../utils/metainfo'
import {Section, SubSection as SubSectionDefinition} from '../../utils/metainfo'
import {useSubSectionSchema} from './useSubSectionSchema'

describe('useSubSectionSchema', () => {
  const baseDefinition = {
    m_def: 'base@123',
    name: 'BaseSection',
  } as Section
  const subtypeDefinition = {
    m_def: 'subtype@123',
    name: 'SubtypeSection',
  } as Section
  const propertyDefinition = {
    sub_section: baseDefinition,
  } as SubSectionDefinition

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('does not enable schema switching unless editing is explicitly allowed', () => {
    vi.spyOn(metainfoUtils, 'getInheritingSections').mockReturnValue([
      subtypeDefinition,
    ] as never)

    const {result} = renderHook(() =>
      useSubSectionSchema({
        value: {} as never,
        getDefinition: () => propertyDefinition,
        change: vi.fn(),
        archivePath: 'data/test_subsection',
      }),
    )

    expect(result.current.canSwitchSubtype).toBe(false)
  })

  it('enables schema switching when editing is explicitly allowed', () => {
    vi.spyOn(metainfoUtils, 'getInheritingSections').mockReturnValue([
      subtypeDefinition,
    ] as never)

    const {result} = renderHook(() =>
      useSubSectionSchema({
        value: {} as never,
        getDefinition: () => propertyDefinition,
        change: vi.fn(),
        canEditSchema: true,
        archivePath: 'data/test_subsection',
      }),
    )

    expect(result.current.canSwitchSubtype).toBe(true)
  })

  it('preserves definition ids when applying a subtype change', () => {
    const change = vi.fn()
    const subtypeWithDefinitionId = {
      ...subtypeDefinition,
      m_raw: {
        definition_id: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
      },
    } as Section

    vi.spyOn(metainfoUtils, 'getInheritingSections').mockReturnValue([
      subtypeWithDefinitionId,
    ] as never)

    const {result} = renderHook(() =>
      useSubSectionSchema({
        value: {} as never,
        getDefinition: () => propertyDefinition,
        change,
        canEditSchema: true,
        archivePath: 'data/test_subsection',
      }),
    )

    act(() => {
      result.current.applySubtypeChange(subtypeWithDefinitionId)
    })

    expect(change).toHaveBeenCalledWith('upsert', {
      m_def: subtypeWithDefinitionId,
      m_def_id: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
    })
  })
})
