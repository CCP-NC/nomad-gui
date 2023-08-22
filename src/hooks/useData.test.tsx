import {render, screen} from '@testing-library/react'
import {useMemo} from 'react'
import {GraphResponse} from '../models/responseModels'
import api from '../utils/api'
import useData, {Route, useDataForRoute} from './useData'
import {Router} from './useRoute'

jest.mock('../utils/api', () => ({
  __esModule: true,
  ...jest.requireActual('../utils/api'),
  default: jest.fn(),
}))
const mockedApi = api as jest.MockedFunction<typeof api>
const renderCount = jest.fn()

it('should render data with useData', async () => {
  function Component() {
    renderCount()
    const query = useMemo(() => ({q: '*'}), [])
    const data = useData(query)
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

it('should render data with useRouteData', async () => {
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
    const query = useMemo(() => ({q: '*'}), [])
    const data = useDataForRoute(query, route)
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
