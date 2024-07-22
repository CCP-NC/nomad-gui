import {act, renderHook} from '@testing-library/react'
import {vi} from 'vitest'

import {MSectionResponse} from '../../models/responseModels'
import SectionProvider from './SectionProvider'
import * as useEditor from './useEditor'
import {useProperty} from './useSection'

describe('useProperty', () => {
  function renderUseProperty({
    property = 'subSection.testProperty',
    loading = false,
  }: {
    property?: string
    loading?: boolean
  }) {
    return renderHook(() => useProperty(property), {
      wrapper: ({children}) => (
        <SectionProvider
          data={
            {
              subSection: {
                testProperty: 'testValue',
              },
            } as MSectionResponse
          }
          loading={loading}
          containingQualifiedSubSection='parentSubSection'
        >
          {children}
        </SectionProvider>
      ),
    })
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
    const {result} = renderUseProperty({})
    expect(result.current.value).toBe('testValue')
  })
  it('returns undefined while loading', () => {
    const {result} = renderUseProperty({loading: true})
    expect(result.current.value).toBe(undefined)
  })
  it('throws an error if the sub section does not exist', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() =>
      renderUseProperty({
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
      const {result} = renderUseProperty({})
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
})
