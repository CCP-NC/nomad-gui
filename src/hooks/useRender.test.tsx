import {renderHook} from '@testing-library/react'
import {act} from 'react-dom/test-utils'
import {vi} from 'vitest'

import useRender from './useRender'

it('renders when render is called', () => {
  const renderCount = vi.fn()
  const {result} = renderHook(() => {
    renderCount()
    return useRender()
  })
  expect(result.current).toBeInstanceOf(Function)
  expect(renderCount).toBeCalledTimes(1)
  act(() => result.current())
  expect(renderCount).toBeCalledTimes(2)
  act(() => result.current())
  expect(renderCount).toBeCalledTimes(3)
})
