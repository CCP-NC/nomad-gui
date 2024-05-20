import {render} from '@testing-library/react'
import mediaQuery from 'css-mediaquery'
import {MockedFunction, vi} from 'vitest'

import Router from '../components/routing/Router'
import loader from '../components/routing/loader'
import {Route} from '../components/routing/types'
import api from './api'

vi.mock('api')
export const mockedApi = api as MockedFunction<typeof api>
export const renderCount = vi.fn()
export const renderWithData = vi.fn()

export async function renderWithRouteData(route: Route<object, object>) {
  const rootRoute: Route = {
    path: '',
    children: [route],
  }
  render(<Router route={rootRoute} loader={loader} />)
}

export function createMatchMedia(width?: number) {
  return (query: string) => ({
    matches: mediaQuery.match(query, {
      width,
    }),
    media: query,
    onchange: null,
    addListener: () => vi.fn(),
    removeListener: () => vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })
}
