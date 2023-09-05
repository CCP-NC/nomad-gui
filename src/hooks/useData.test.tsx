import {act, render, screen} from '@testing-library/react'
import {expect, it, vi} from 'vitest'
import {useMemo} from 'react'
import {GraphResponse} from '../models/responseModels'
import {mockedApi, renderCount} from '../utils/testUtils'
import useData, {routerLoader, useDataForRoute, useRouteData} from './useData'
import {Route, Router, makeRoute} from './useRoute'
import {RawSearchParams} from './useSearch'

vi.mock('../utils/api')

describe('testing useData hooks', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })
  it('should render data with useData', async () => {
    function Component() {
      renderCount()
      const request = useMemo(() => ({q: '*'}), [])
      const data = useData(request)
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
      const data = useDataForRoute(request, route)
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
})
