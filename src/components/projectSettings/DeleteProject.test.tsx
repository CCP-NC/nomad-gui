import {useNavigate} from '@tanstack/react-router'
import userEvent from '@testing-library/user-event'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {useDeleteProject} from '../../api/mutations'
import {render, screen, waitFor} from '../../utils/test.helper'
import DeleteProjectCard from './DeleteProject'

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-router')>()
  return {
    ...actual,
    useNavigate: vi.fn(),
  }
})

vi.mock('../../api/mutations', () => ({
  useDeleteProject: vi.fn(),
}))

describe('DeleteProjectCard', () => {
  const mutate = vi.fn()
  const navigate = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(useNavigate).mockReturnValue(navigate)
    vi.mocked(useDeleteProject).mockReturnValue({
      mutate,
      isPending: false,
      isSuccess: false,
      isError: false,
    } as unknown as ReturnType<typeof useDeleteProject>)
  })

  async function confirmDelete() {
    await userEvent.click(screen.getByRole('button', {name: 'Delete Project'}))
    await userEvent.type(screen.getByPlaceholderText('Project Id'), 'project-1')
    await userEvent.click(screen.getByRole('button', {name: 'Delete'}))
  }

  it('closes the dialog before navigating away after a successful delete', async () => {
    mutate.mockImplementation(
      (_variables: {projectId: string}, options?: {onSuccess?: () => void}) => {
        options?.onSuccess?.()
      },
    )

    const {rerender} = render(<DeleteProjectCard projectId='project-1' />)
    await confirmDelete()

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
    expect(navigate).not.toHaveBeenCalled()

    vi.mocked(useDeleteProject).mockReturnValue({
      mutate,
      isPending: false,
      isSuccess: true,
      isError: false,
    } as unknown as ReturnType<typeof useDeleteProject>)
    rerender(<DeleteProjectCard projectId='project-1' />)

    await waitFor(() => {
      expect(navigate).toHaveBeenCalledWith({to: '/projects'})
    })
  })
})
