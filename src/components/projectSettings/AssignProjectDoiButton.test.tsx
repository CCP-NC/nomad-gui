import {render, screen, waitFor, within} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {describe, expect, it, vi} from 'vitest'

import {useAssignProjectDoi} from '../../api/mutations'
import AssignProjectDoiButton from './AssignProjectDoiButton'

vi.mock('../../api/mutations')
const mockMutate = vi.fn()

const mockPublishedProject = {
  upload_id: 'publishedId',
  published: true,
}

const mockUnpublishedProject = {
  upload_id: 'unpublishedId',
  published: false,
}

const mockUseAssignProjectDoiReturnValue = {
  mutate: mockMutate,
  isPending: false as const,
  error: null,
  data: undefined,
  variables: undefined,
  isError: false as const,
  isIdle: true as const,
  isSuccess: false as const,
  status: 'idle' as const,
  isPaused: false as const,
  mutateAsync: vi.fn(),
  reset: vi.fn(),
  context: undefined,
  failureCount: 0,
  failureReason: null,
  submittedAt: 0,
}

const setupPublished = () => {
  const user = userEvent.setup()
  render(<AssignProjectDoiButton project={mockPublishedProject} />)
  expect(vi.mocked(useAssignProjectDoi)).toHaveBeenCalledWith(
    mockPublishedProject.upload_id,
  )
  return {user}
}

const openDialog = async (user: ReturnType<typeof userEvent.setup>) => {
  const assignButton = screen.getByRole('button', {name: 'Assign DOI'})
  await user.click(assignButton)
  return screen.getByRole('dialog')
}

describe('AssignProjectDoiButton with confirmation dialog', () => {
  beforeEach(async () => {
    vi.mocked(useAssignProjectDoi).mockReturnValue(
      mockUseAssignProjectDoiReturnValue,
    )
  })

  it('has disabled button for unpublished project', async () => {
    render(<AssignProjectDoiButton project={mockUnpublishedProject} />)
    expect(vi.mocked(useAssignProjectDoi)).toHaveBeenCalledWith(
      mockUnpublishedProject.upload_id,
    )

    const assignButton = screen.getByRole('button', {name: 'Assign DOI'})
    expect(assignButton).toBeDisabled()
  })

  it('does not mutate on cancel', async () => {
    const {user} = setupPublished()
    const dialog = await openDialog(user)

    const cancelButton = within(dialog).getByRole('button', {
      name: 'Cancel',
    })
    await user.click(cancelButton)
    expect(mockMutate).toHaveBeenCalledTimes(0)
    await waitFor(() => expect(dialog).not.toBeInTheDocument())
  })

  it('mutates on confirm', async () => {
    const {user} = setupPublished()
    const confirmDialog = await openDialog(user)

    const confirmButton = within(confirmDialog).getByRole('button', {
      name: 'Assign DOI',
    })
    await user.click(confirmButton)
    expect(mockMutate).toHaveBeenCalledOnce()
    await waitFor(() => expect(confirmDialog).not.toBeInTheDocument())
  })
})
