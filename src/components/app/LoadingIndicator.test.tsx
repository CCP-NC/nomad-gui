import {act, render, screen} from '@testing-library/react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import {useIsApiLoading} from '../../api/useApi'
import {LoadingIndicator} from './LoadingIndicator'

vi.mock('../../api/useApi', () => ({
  useIsApiLoading: vi.fn(),
}))

const mockUseIsApiLoading = vi.mocked(useIsApiLoading)

describe('LoadingIndicator', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders nothing when API is not loading', () => {
    mockUseIsApiLoading.mockReturnValue([false, () => {}])
    const {container} = render(<LoadingIndicator />)
    expect(container.firstChild).toBeNull()
  })

  it('does not render LinearProgress immediately for fast requests (<100ms)', () => {
    mockUseIsApiLoading.mockReturnValue([true, () => {}])
    const {rerender} = render(<LoadingIndicator />)

    // Immediately at 0ms: nothing shown
    expect(screen.queryByRole('progressbar')).toBeNull()

    // At 50ms: still nothing shown
    act(() => {
      vi.advanceTimersByTime(50)
    })
    expect(screen.queryByRole('progressbar')).toBeNull()

    // Request completes before 100ms
    mockUseIsApiLoading.mockReturnValue([false, () => {}])
    rerender(<LoadingIndicator />)

    // Advance past 100ms: indicator was never rendered
    act(() => {
      vi.advanceTimersByTime(100)
    })
    expect(screen.queryByRole('progressbar')).toBeNull()
  })

  it('renders LinearProgress when loading exceeds 100ms', () => {
    mockUseIsApiLoading.mockReturnValue([true, () => {}])
    render(<LoadingIndicator />)

    // Still hidden right before 100ms
    act(() => {
      vi.advanceTimersByTime(99)
    })
    expect(screen.queryByRole('progressbar')).toBeNull()

    // Reaches 100ms: visible
    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(screen.getByRole('progressbar')).toBeInTheDocument()
  })

  it('maintains indicator for minimum display duration (300ms) once shown', () => {
    mockUseIsApiLoading.mockReturnValue([true, () => {}])
    const {rerender} = render(<LoadingIndicator />)

    // Show the indicator at 100ms
    act(() => {
      vi.advanceTimersByTime(100)
    })
    expect(screen.getByRole('progressbar')).toBeInTheDocument()

    // Request finishes after only 20ms of being visible (at 120ms total)
    act(() => {
      vi.advanceTimersByTime(20)
    })
    mockUseIsApiLoading.mockReturnValue([false, () => {}])
    rerender(<LoadingIndicator />)

    // Should remain visible (280ms remaining of 300ms min display duration)
    expect(screen.getByRole('progressbar')).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(279)
    })
    expect(screen.getByRole('progressbar')).toBeInTheDocument()

    // Minimum display duration completes
    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(screen.queryByRole('progressbar')).toBeNull()
  })

  it('renders immediately when delayMs=0 is provided', () => {
    mockUseIsApiLoading.mockReturnValue([true, () => {}])
    render(<LoadingIndicator delayMs={0} />)
    expect(screen.getByRole('progressbar')).toBeInTheDocument()
  })
})
