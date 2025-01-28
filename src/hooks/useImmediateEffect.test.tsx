import {renderHook} from '@testing-library/react'
import {vi} from 'vitest'

import {JSONObject} from '../utils/types'
import useImmediateEffect from './useImmediateEffect'

it('calls effect on render without deps', () => {
  const effect = vi.fn()
  renderHook(() => {
    return useImmediateEffect(effect, [])
  })
  expect(effect).toHaveBeenCalledTimes(1)
})

it('calls effect on render with deps', () => {
  const effect = vi.fn()
  renderHook(() => {
    return useImmediateEffect(effect, [true])
  })
  expect(effect).toHaveBeenCalledTimes(1)
})

it('does not call effect on re-render with unchanged deps', () => {
  const effect = vi.fn()
  const {rerender} = renderHook(
    ({dep}: {dep: boolean}) => {
      useImmediateEffect(effect, [dep])
    },
    {initialProps: {dep: false}},
  )
  expect(effect).toHaveBeenCalledTimes(1)

  rerender({dep: false})
  expect(effect).toHaveBeenCalledTimes(1)
})

it('calls effect on re-render with changed deps', () => {
  const effect = vi.fn()
  const {rerender} = renderHook(
    ({dep}: {dep: boolean}) => {
      useImmediateEffect(effect, [dep])
    },
    {initialProps: {dep: false}},
  )
  expect(effect).toHaveBeenCalledTimes(1)

  rerender({dep: true})
  expect(effect).toHaveBeenCalledTimes(2)
})

it('calls effect on re-render with changed object deps', () => {
  const effect = vi.fn()
  const obj = {a: 1}
  const {rerender} = renderHook(
    ({dep}: {dep: JSONObject}) => {
      useImmediateEffect(effect, [dep])
    },
    {initialProps: {dep: obj}},
  )
  expect(effect).toHaveBeenCalledTimes(1)

  rerender({dep: {...obj}})
  expect(effect).toHaveBeenCalledTimes(2)
})

it('calls destructuor', () => {
  const destructor = vi.fn()
  const {rerender} = renderHook(
    ({dep}: {dep: boolean}) => {
      useImmediateEffect(() => destructor, [dep])
    },
    {initialProps: {dep: false}},
  )
  expect(destructor).toHaveBeenCalledTimes(0)

  rerender({dep: false})
  expect(destructor).toHaveBeenCalledTimes(0)

  rerender({dep: true})
  expect(destructor).toHaveBeenCalledTimes(1)
})
