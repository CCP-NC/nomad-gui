import {act, fireEvent, render, screen} from '@testing-library/react'
import {useMemo, useState} from 'react'
import {expect, it, vi} from 'vitest'

import {GraphResponse} from '../models/responseModels'
import {mockedApi, renderCount} from '../utils/testUtils'
import useData, {
  normalizeGraph,
  routerLoader,
  useDataForRoute,
  useRouteData,
} from './useData'
import {Outlet, Route, Router, makeRoute} from './useRoute'
import {RawSearchParams} from './useSearch'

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

describe('useRouteData', () => {
  it('should render data with useRouteData', async () => {
    const route: Route = {
      path: '',
      children: [
        {
          path: 'parent',
          children: [
            makeRoute({
              path: 'child',
              validateSearch: (search: RawSearchParams) => {
                return {
                  key: search.key || 'p',
                }
              },
              request: (params, search) => ({
                [search.key || 'q']: '*',
              }),
              component: Component,
            }),
          ],
        },
      ],
    }

    function Component() {
      renderCount()
      const data = useRouteData()
      return <div>key: {Object.keys(data).join('')}</div>
    }

    window.history.replaceState(null, '', '/parent/child')
    mockedApi.mockResolvedValue({
      parent: {child: {q: 'test_value'}},
    } as GraphResponse)

    render(<Router route={route} loader={routerLoader} />)
    expect(await screen.findByText('key: q')).toBeInTheDocument()
    expect(renderCount).toBeCalledTimes(1)
    expect(mockedApi).toBeCalledTimes(1)
    expect(mockedApi).toHaveBeenCalledWith({parent: {child: {q: '*'}}})

    mockedApi.mockResolvedValue({
      parent: {child: {o: 'test_value'}},
    } as GraphResponse)
    await act(() => window.history.pushState(null, '', '/parent/child?key=o'))
    expect(screen.getByText('key: o')).toBeInTheDocument()
    expect(renderCount).toBeCalledTimes(2)
    expect(mockedApi).toBeCalledTimes(2)
    expect(mockedApi).toHaveBeenCalledWith({parent: {child: {o: '*'}}})
  })

  it.each([
    ['whole route', '/data', {data: {'*': '*'}}],
    ['sub route', '/data/more', {data: {'*': '*'}}],
  ])('uses the right request for %s', async (description, path, request) => {
    const route: Route = {
      path: '',
      component: Outlet,
      children: [
        {
          path: 'data',
          request: {'*': '*'},
          component: Outlet,
          children: [
            {
              path: 'more',
              component: 'div',
            },
          ],
        },
      ],
    }
    mockedApi.mockResolvedValue({data: {}} as GraphResponse)
    window.history.replaceState(null, '', path)
    await act(() => render(<Router route={route} loader={routerLoader} />))
    expect(mockedApi).toBeCalledTimes(1)
    expect(mockedApi).toBeCalledWith(request)
  })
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
