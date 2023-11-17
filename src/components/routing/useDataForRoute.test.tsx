import {act, fireEvent, render, screen} from '@testing-library/react'
import {useMemo, useState} from 'react'
import {expect, it, vi} from 'vitest'

import {GraphResponse} from '../../models/responseModels'
import {mockedApi, renderCount} from '../../utils/testUtils'
import Router from './Router'
import {Route} from './types'
import useDataForRoute from './useDataForRoute'

vi.mock('../../utils/api')

afterEach(() => {
  vi.restoreAllMocks()
})

describe('useDataForRoute', () => {
  it('should render data with useDataForRoute', async () => {
    const route: Route = {
      path: '',
      children: [
        {
          path: 'parent',
          children: [
            {
              path: 'child',
              component: Component,
            },
          ],
        },
      ],
    }

    function Component() {
      renderCount()
      const request = useMemo(() => ({q: '*'}), [])
      const data = useDataForRoute({request, route})
      return (
        <>
          <div>{data?.q as string}</div>
        </>
      )
    }

    window.history.replaceState(null, '', '/parent/child')
    mockedApi.mockResolvedValue({
      parent: {child: {q: 'test_value'}},
    } as GraphResponse)

    render(<Router route={route} />)

    expect(renderCount).toBeCalledTimes(1)
    expect(mockedApi).toBeCalledTimes(1)
    expect(mockedApi).toHaveBeenCalledWith({parent: {child: {q: '*'}}})
    expect(screen.queryByText(/test_value/)).not.toBeInTheDocument()

    expect(await screen.findByText(/test_value/)).toBeInTheDocument()
    expect(renderCount).toBeCalledTimes(2)
  })

  it('should return initialData', () => {
    const route: Route = {
      path: '/*',
      component: Component,
    }

    function Component() {
      renderCount()
      const initialData = {q: 'test_value'}
      const data = useDataForRoute({request: undefined, route, initialData})
      return (
        <>
          <div>{data?.q as string}</div>
        </>
      )
    }

    render(<Router route={route} />)

    expect(renderCount).toBeCalledTimes(1)
    expect(mockedApi).not.toBeCalled()
    expect(screen.queryByText(/test_value/)).toBeInTheDocument()
  })

  it('update only if requested', async () => {
    const route: Route = {
      path: '/',
      component: Component,
    }

    function Component() {
      renderCount()
      const [update, setUpdate] = useState(false)
      const request = useMemo(() => ({q: '*'}), [])
      const data = useDataForRoute({request, route, update})
      return (
        <>
          <div>{data?.q as string}</div>
          <button onClick={() => setUpdate((value) => !value)}>Click me</button>
        </>
      )
    }

    window.history.replaceState(null, '', '/')
    render(<Router route={route} />)

    mockedApi.mockResolvedValue({q: 'test_value'} as GraphResponse)

    expect(renderCount).toBeCalledTimes(1)
    expect(mockedApi).not.toBeCalled()
    expect(screen.queryByText(/test_value/)).not.toBeInTheDocument()

    const button = screen.getByRole('button')
    expect(button).toBeInTheDocument()
    act(() => fireEvent.click(button))

    expect(renderCount).toBeCalledTimes(2)
    expect(mockedApi).toBeCalledTimes(1)
    expect(await screen.findByText(/test_value/)).toBeInTheDocument()
    expect(renderCount).toBeCalledTimes(3)

    act(() => fireEvent.click(button))
    expect(renderCount).toBeCalledTimes(4)
    expect(mockedApi).toBeCalledTimes(1)
    expect(screen.queryByText(/test_value/)).toBeInTheDocument()

    mockedApi.mockResolvedValue({q: 'new_value'} as GraphResponse)
    act(() => fireEvent.click(button))
    expect(renderCount).toBeCalledTimes(5)
    expect(mockedApi).toBeCalledTimes(2)
    expect(await screen.findByText(/new_value/)).toBeInTheDocument()
    expect(renderCount).toBeCalledTimes(6)
  })
})
