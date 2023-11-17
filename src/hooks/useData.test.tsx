import {render, screen} from '@testing-library/react'
import {useMemo} from 'react'
import {expect, it, vi} from 'vitest'

import {GraphResponse} from '../models/responseModels'
import {mockedApi, renderCount} from '../utils/testUtils'
import useData, {normalizeGraph} from './useData'

vi.mock('../utils/api')

afterEach(() => {
  vi.restoreAllMocks()
})

describe('testing request normalization', () => {
  it('does nothing, if not necessary', () => {
    expect(normalizeGraph({a: 'b'})).toEqual({a: 'b'})
  })
  it('replaces keys', () => {
    expect(normalizeGraph({'a/b': 'c'})).toEqual({a: {b: 'c'}})
  })
  it('is recursive', () => {
    expect(normalizeGraph({a: {'b/c': 'd'}})).toEqual({a: {b: {c: 'd'}}})
  })
})

describe('useData', () => {
  it('useData has no effect without request', () => {
    function Component() {
      renderCount()
      useData({})
      return null
    }
    render(<Component />)
    expect(mockedApi).not.toBeCalled()
    expect(renderCount).toBeCalledTimes(1)
  })
  it('should render data with useData', async () => {
    function Component() {
      renderCount()
      const request = useMemo(() => ({q: '*'}), [])
      const data = useData({request})
      return (
        <>
          <div>{data?.q as string}</div>
        </>
      )
    }

    mockedApi.mockResolvedValue({q: 'test_value'} as GraphResponse)

    render(<Component />)

    expect(renderCount).toBeCalledTimes(1)
    expect(mockedApi).toBeCalledTimes(1)
    expect(mockedApi).toHaveBeenCalledWith({q: '*'})
    expect(screen.queryByText(/test_value/)).not.toBeInTheDocument()

    expect(await screen.findByText(/test_value/)).toBeInTheDocument()
    expect(renderCount).toBeCalledTimes(2)
  })
})
