import {render} from '@testing-library/react'
import {Route, routerLoader} from '../hooks/useData'
import {Router} from '../hooks/useRoute'
import api from './api'
jest.mock('api')
export const mockedApi = api as jest.MockedFunction<typeof api>
export const renderCount = jest.fn()

export async function renderWithRouteData(route: Route<object, object>) {
  const rootRoute: Route = {
    path: '',
    children: [route],
  }
  render(<Router route={rootRoute} loader={routerLoader} />)
}
