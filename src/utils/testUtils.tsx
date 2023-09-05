import {render} from '@testing-library/react'
import {vi, MockedFunction} from 'vitest'
import {routerLoader} from '../hooks/useData'
import {Route, Router} from '../hooks/useRoute'
import api from './api'
vi.mock('api')
export const mockedApi = api as MockedFunction<typeof api>
export const renderCount = vi.fn()

export async function renderWithRouteData(route: Route<object, object>) {
  const rootRoute: Route = {
    path: '',
    children: [route],
  }
  render(<Router route={rootRoute} loader={routerLoader} />)
}
