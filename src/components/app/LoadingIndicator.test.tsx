import {render, screen} from '@testing-library/react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {useIsApiLoading} from '../../hooks/useApi'
import {RouteData} from '../routing/types'
import useRoute from '../routing/useRoute'
import {LoadingIndicator} from './LoadingIndicator'

// Mock the hooks
vi.mock('../../hooks/useApi', () => ({
  useIsApiLoading: vi.fn(),
}))

vi.mock('../routing/useRoute', () => ({
  default: vi.fn(),
}))

const mockUseIsApiLoading = vi.mocked(useIsApiLoading)
const mockUseRoute = vi.mocked(useRoute)

describe('LoadingIndicator', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders LinearProgress when route is loading', () => {
    mockUseRoute.mockReturnValue({isLoading: true} as RouteData)
    mockUseIsApiLoading.mockReturnValue([false, () => {}])

    render(<LoadingIndicator />)

    expect(screen.getByRole('progressbar')).toBeInTheDocument()
  })

  it('renders LinearProgress when API is loading', () => {
    mockUseRoute.mockReturnValue({isLoading: false} as RouteData)
    mockUseIsApiLoading.mockReturnValue([true, () => {}])

    render(<LoadingIndicator />)

    expect(screen.getByRole('progressbar')).toBeInTheDocument()
  })

  it('renders LinearProgress when both route and API are loading', () => {
    mockUseRoute.mockReturnValue({isLoading: true} as RouteData)
    mockUseIsApiLoading.mockReturnValue([true, () => {}])

    render(<LoadingIndicator />)

    expect(screen.getByRole('progressbar')).toBeInTheDocument()
  })

  it('renders nothing when neither route nor API is loading', () => {
    mockUseRoute.mockReturnValue({isLoading: false} as RouteData)
    mockUseIsApiLoading.mockReturnValue([false, () => {}])

    const {container} = render(<LoadingIndicator />)

    expect(container.firstChild).toBeNull()
  })
})
