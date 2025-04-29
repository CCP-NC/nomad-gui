import {screen} from '@testing-library/react'
import {vi} from 'vitest'

import * as useIsApiLoading from '../../hooks/useApi'
import {rootRoute} from '../../rootRoute'
import {renderWithRouteData} from '../../utils/test.helper'
import {RouteData} from '../routing/types'
import * as useRoute from '../routing/useRoute'

describe('App', () => {
  it('renders without loading indictor', () => {
    vi.spyOn(useRoute, 'default').mockImplementation(
      () =>
        ({
          isLoading: false,
          matches: () => false,
          fullMatch: [],
        }) as unknown as RouteData,
    )
    vi.spyOn(useIsApiLoading, 'useIsApiLoading').mockImplementation(() => [
      false,
      () => {},
    ])
    renderWithRouteData(rootRoute)
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
  })

  it('renders with loading indicator', () => {
    vi.spyOn(useRoute, 'default').mockImplementation(
      () =>
        ({
          isLoading: true,
          matches: () => false,
          fullMatch: [],
        }) as unknown as RouteData,
    )
    vi.spyOn(useIsApiLoading, 'useIsApiLoading').mockImplementation(() => [
      false,
      () => {},
    ])
    renderWithRouteData(rootRoute)
    expect(screen.getByRole('progressbar')).toBeInTheDocument()
  })
})
