import {render, screen} from '@testing-library/react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {useIsApiLoading} from '../../hooks/useApi'
import {LoadingIndicator} from './LoadingIndicator'

vi.mock('../../hooks/useApi', () => ({
  useIsApiLoading: vi.fn(),
}))

const mockUseIsApiLoading = vi.mocked(useIsApiLoading)

describe('LoadingIndicator', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders LinearProgress when API is loading', () => {
    mockUseIsApiLoading.mockReturnValue([true, () => {}])
    render(<LoadingIndicator />)
    expect(screen.getByRole('progressbar')).toBeInTheDocument()
  })

  it('renders nothing when API is not loading', () => {
    mockUseIsApiLoading.mockReturnValue([false, () => {}])
    const {container} = render(<LoadingIndicator />)
    expect(container.firstChild).toBeNull()
  })
})
