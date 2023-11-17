import {fireEvent, render, screen, waitFor} from '@testing-library/react'
import {act} from 'react-dom/test-utils'
import {it, vi} from 'vitest'

import {GraphResponse} from '../../models/responseModels'
import {mockedApi, renderCount, renderWithData} from '../../utils/testUtils'
import Outlet from '../routing/Outlet'
import Router from '../routing/Router'
import {Route} from '../routing/types'
import useRoute from '../routing/useRoute'
import {TreeNavigation} from './TreeNavigation'

vi.mock('../../utils/api')
const createInitialData = vi.fn()

const recursiveSubRoute: Route = {
  path: ':data',
  component: () => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const {location} = useRoute()
    renderWithData(location)
    return <div>data</div>
  },
}

recursiveSubRoute.children = [recursiveSubRoute]

const route: Route = {
  path: '',
  children: [
    {
      path: 'parent',
      component: () => {
        renderCount()
        return (
          <>
            <TreeNavigation
              initialData={createInitialData()}
              request={{'*': '*'}}
              expandable={() => true}
              path='data'
            />
            <Outlet />
          </>
        )
      },
      children: [
        {
          ...recursiveSubRoute,
          path: 'data',
        },
      ],
    },
  ],
}

afterEach(() => {
  vi.restoreAllMocks()
})

it('renders the root', () => {
  createInitialData.mockReturnValue({a: {}, b: {}})
  window.history.replaceState(null, '', '/parent/data')
  render(<Router route={route} />)
  expect(renderCount).toBeCalledTimes(1)
  expect(mockedApi).not.toBeCalled()
  expect(renderWithData).toBeCalledWith('/parent/data')

  expect(screen.getByText('a')).toBeVisible()
})

it('renders nodes for current route', () => {
  createInitialData.mockReturnValue({a: {aa: {}, bb: {}}, b: {ba: {}}})
  window.history.replaceState(null, '', '/parent/data/a')
  render(<Router route={route} />)
  expect(renderCount).toBeCalledTimes(1)
  expect(mockedApi).not.toBeCalled()
  expect(renderWithData).toBeCalledWith('/parent/data/a')
  expect(screen.getByText('a')).toBeVisible()
  expect(screen.queryByText('ba')).not.toBeVisible()
  expect(screen.getByText('aa')).toBeVisible()
})

it('expands but does not call api on route change select', async () => {
  createInitialData.mockReturnValue({a: {ab: {}}})
  window.history.replaceState(null, '', '/parent/data')
  render(<Router route={route} />)

  expect(renderCount).toBeCalledTimes(1)
  expect(mockedApi).not.toBeCalled()
  expect(screen.getByText('a')).toBeVisible()
  expect(screen.queryByText('ab')).not.toBeVisible()

  await act(() => window.history.pushState(null, '', '/parent/data/a'))
  expect(mockedApi).not.toBeCalled()
  expect(screen.queryByText('ab')).toBeVisible()
})

it('expands and calls api when toggled', async () => {
  createInitialData.mockReturnValue({a: {}})
  window.history.replaceState(null, '', '/parent/data')
  render(<Router route={route} />)

  expect(renderCount).toBeCalledTimes(1)
  expect(mockedApi).not.toBeCalled()
  expect(screen.getByText('a')).toBeVisible()

  mockedApi.mockResolvedValue({
    parent: {data: {a: {ab: {}}}},
  } as GraphResponse)

  const toggle = screen.getByTestId('toggle')
  expect(toggle).toBeVisible()
  await act(() => fireEvent.click(toggle))
  expect(mockedApi).toBeCalledWith({
    parent: {data: {a: {'*': '*'}}},
  })
  expect(screen.queryByText('ab')).toBeVisible()

  mockedApi.mockReset()
  await act(() => fireEvent.click(toggle))
  await waitFor(() => expect(screen.queryByText('ab')).not.toBeVisible())
  expect(mockedApi).not.toBeCalled()
})

it('expands when closed and later route change selects it', async () => {
  createInitialData.mockReturnValue({a: {}})
  window.history.replaceState(null, '', '/parent/data')
  render(<Router route={route} />)

  mockedApi.mockResolvedValue({
    parent: {data: {a: {ab: {}}}},
  } as GraphResponse)

  const toggle = screen.getByTestId('toggle')
  await act(() => fireEvent.click(toggle))
  mockedApi.mockReset()

  await act(() => fireEvent.click(toggle))
  await waitFor(() => expect(screen.queryByText('ab')).not.toBeVisible())
  await act(() => window.history.pushState(null, '', '/parent/data/a'))
  expect(mockedApi).not.toBeCalled()
  expect(screen.queryByText('ab')).toBeVisible()
})
