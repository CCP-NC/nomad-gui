import {render, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import CreateProjectAction from './CreateProjectAction'

const mockNavigate = vi.fn()
const mockPost = vi.fn()
const mockInvalidateQueries = vi.fn()
const mockShowError = vi.fn()

vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => mockNavigate,
}))

vi.mock('@tanstack/react-query', () => ({
  useQueryClient: () => ({
    invalidateQueries: mockInvalidateQueries,
  }),
}))

vi.mock('../../api/useApi', () => ({
  __esModule: true,
  default: () => ({
    post: mockPost,
  }),
}))

vi.mock('../../components/snackbar/useSnackbar', () => ({
  useSnackbar: () => ({
    showError: mockShowError,
  }),
}))

describe('CreateProjectAction', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('creates project and navigates on success', async () => {
    mockPost.mockResolvedValue({upload_id: 'new-project-id'})

    render(<CreateProjectAction />)

    await userEvent.click(screen.getByRole('button', {name: /new project/i}))

    await waitFor(() => {
      expect(mockPost).toHaveBeenCalledWith('uploads')
      expect(mockInvalidateQueries).toHaveBeenCalledWith({
        queryKey: ['projects'],
      })
      expect(mockNavigate).toHaveBeenCalledWith({to: './new-project-id'})
    })
    expect(mockShowError).not.toHaveBeenCalled()
  })

  it('shows backend error via snackbar helper when project creation fails', async () => {
    const backendError = new Error(
      'The maximum number of uploads has been reached. Limit of 20 uploads.',
    )
    mockPost.mockRejectedValue(backendError)

    render(<CreateProjectAction />)

    await userEvent.click(screen.getByRole('button', {name: /new project/i}))

    await waitFor(() => {
      expect(mockShowError).toHaveBeenCalledWith(backendError)
    })
    expect(mockNavigate).not.toHaveBeenCalled()
  })

  it('shows generic error via snackbar helper for other failures', async () => {
    const error = new Error('Internal server error')
    mockPost.mockRejectedValue(error)

    render(<CreateProjectAction />)

    await userEvent.click(screen.getByRole('button', {name: /new project/i}))

    await waitFor(() => {
      expect(mockShowError).toHaveBeenCalledWith(error)
    })
  })
})
