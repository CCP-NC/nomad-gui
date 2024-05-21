import {act, renderHook} from '@testing-library/react'
import {vi} from 'vitest'

import {MSectionResponse} from '../../models/responseModels'
import * as useEditor from './useEditor'
import {createSectionContext, usePropertyConditional} from './useSection'

describe('usePropertyConditional', () => {
  function renderUsePropertyConditional({
    property = 'subSection.testProperty',
    undefinedProperty = false,
    loading = false,
  }: {
    property?: string
    undefinedProperty?: boolean
    loading?: boolean
  }) {
    return renderHook(
      () => usePropertyConditional(undefinedProperty ? undefined : property),
      {
        wrapper: ({children}) =>
          createSectionContext(
            {
              subSection: {
                testProperty: 'testValue',
              },
            } as MSectionResponse,
            loading,
            children,
            'parentSubSection',
          ),
      },
    )
  }

  const submitChange = vi.fn()

  beforeAll(() => {
    vi.spyOn(useEditor, 'default').mockReturnValue({
      submitChange,
    } as unknown as ReturnType<typeof useEditor.default>)
  })

  beforeEach(() => {
    submitChange.mockClear()
  })

  it('returns the property value', () => {
    const {result} = renderUsePropertyConditional({})
    expect(result.current.value).toBe('testValue')
  })
  it('returns undefined for undefined properties', () => {
    const {result} = renderUsePropertyConditional({undefinedProperty: true})
    expect(result.current.value).toBe(undefined)
  })
  it('returns undefined while loading', () => {
    const {result} = renderUsePropertyConditional({loading: true})
    expect(result.current.value).toBe(undefined)
  })
  it('throws an error if the sub section does not exist', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() =>
      renderUsePropertyConditional({
        property: 'nonExistingSubSection.nonExistentProperty',
      }),
    ).toThrow()
  })
  it.each([
    ['with value', 'newValue'],
    ['with no value', undefined],
  ])(
    'submits changes %s',
    (description: string, newValue: string | undefined) => {
      const {result} = renderUsePropertyConditional({})
      act(() => result.current.onChange(newValue))
      expect(submitChange).toHaveBeenCalledWith({
        lastValue: undefined,
        newValue: newValue,
        originalValue: 'testValue',
        qualifiedProperty: 'parentSubSection.subSection.testProperty',
      })
      expect(result.current.value).toBe(newValue)
    },
  )
  it('does not allow to change undefined properties', () => {
    vi.spyOn(console, 'assert').mockImplementation(() => {})
    const {result} = renderUsePropertyConditional({undefinedProperty: true})
    expect(() => act(() => result.current.onChange('newValue'))).toThrow()
  })
})
