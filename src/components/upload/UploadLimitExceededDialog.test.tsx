import {fireEvent, render, screen} from '@testing-library/react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import UploadLimitExceededDialog from './UploadLimitExceededDialog'

const mocks = vi.hoisted(() => ({
  navigate: vi.fn(),
}))

vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => mocks.navigate,
}))

describe('UploadLimitExceededDialog', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders nothing when closed', () => {
    render(<UploadLimitExceededDialog open={false} onClose={vi.fn()} />)

    expect(screen.queryByText('Upload limit reached')).not.toBeInTheDocument()
  })

  it('shows the limit-reached message when open', () => {
    render(<UploadLimitExceededDialog open={true} onClose={vi.fn()} />)

    expect(screen.getByText('Upload limit reached')).toBeInTheDocument()
    expect(
      screen.getByText(/You've hit your max unpublished uploads/i),
    ).toBeInTheDocument()
  })

  it('calls onClose without navigating when Close is clicked', () => {
    const onClose = vi.fn()
    render(<UploadLimitExceededDialog open={true} onClose={onClose} />)

    fireEvent.click(screen.getByText('Close'))

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(mocks.navigate).not.toHaveBeenCalled()
  })

  it('closes and navigates to the projects page when Go to projects is clicked', () => {
    const onClose = vi.fn()
    render(<UploadLimitExceededDialog open={true} onClose={onClose} />)

    fireEvent.click(screen.getByText('Go to projects'))

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(mocks.navigate).toHaveBeenCalledWith({to: '/projects'})
  })
})
