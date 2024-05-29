import {render} from '@testing-library/react'
import mediaQuery from 'css-mediaquery'
import {MockedFunction, vi} from 'vitest'

import Router from '../components/routing/Router'
import loader from '../components/routing/loader'
import {DefaultSearch, Route} from '../components/routing/types'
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

export async function importLazyComponents<
  Request,
  Response,
  Search extends DefaultSearch,
>(route: Route<Request, Response, Search>) {
  function getAllLazyComponents(route: Route, visited: Set<Route> = new Set()) {
    if (visited.has(route)) {
      return []
    }
    visited.add(route)
    const components: (() => Promise<{default: React.ElementType}>)[] = []
    if (route.lazyComponent) {
      components.push(route.lazyComponent)
    }
    if (route.children) {
      for (const child of route.children) {
        components.push(...getAllLazyComponents(child, visited))
      }
    }
    return components
  }

  for (const importComponent of getAllLazyComponents(
    route as unknown as Route,
  )) {
    await importComponent()
  }
}
