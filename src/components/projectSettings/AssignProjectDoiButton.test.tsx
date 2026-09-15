import {render, screen, waitFor, within} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {describe, expect, it, vi} from 'vitest'

import {useAssignProjectDoi} from '../../api/mutations'
import {UploadResponse as ProjectResponse} from '../../models/graphResponseModels'
import AssignProjectDoiButton from './AssignProjectDoiButton'

vi.mock('../../api/mutations')
const mockMutate = vi.fn()

const mockPublishedProject: ProjectResponse = {
  upload_id: 'publishedId',
  published: true,
}

const mockUnpublishedProject: ProjectResponse = {
  upload_id: 'unpublishedId',
  published: false,
}

type MutationState = {
  isPending?: boolean
  isSuccess?: boolean
  error?: Error | null
}

const mockAssignDoiState = (state: MutationState) =>
  vi.mocked(useAssignProjectDoi).mockReturnValue({
    mutate: mockMutate,
    reset: vi.fn(),
    isPending: false,
    isSuccess: false,
    error: null,
    ...state,
  } as never)

const renderButton = (project: ProjectResponse) => {
  const user = userEvent.setup()
  const view = render(<AssignProjectDoiButton project={project} />)
  expect(vi.mocked(useAssignProjectDoi)).toHaveBeenCalledWith()
  const rerenderButton = (updatedProject: ProjectResponse) =>
    view.rerender(<AssignProjectDoiButton project={updatedProject} />)
  return {user, rerenderButton}
}

const openDialog = async (user: ReturnType<typeof userEvent.setup>) => {
  const assignButton = screen.getByRole('button', {name: 'Assign DOI'})
  await user.click(assignButton)
  return screen.getByRole('dialog')
}

describe('AssignProjectDoiButton with confirmation dialog', () => {
  beforeEach(() => {
    mockAssignDoiState({})
  })

  it('has disabled button for unpublished project', async () => {
    renderButton(mockUnpublishedProject)

    const assignButton = screen.getByRole('button', {name: 'Assign DOI'})
    expect(assignButton).toBeDisabled()
  })

  it('does not mutate on cancel', async () => {
    const {user} = renderButton(mockPublishedProject)
    const dialog = await openDialog(user)

    const cancelButton = within(dialog).getByRole('button', {
      name: 'Cancel',
    })
    await user.click(cancelButton)
    expect(mockMutate).toHaveBeenCalledTimes(0)
    await waitFor(() => expect(dialog).not.toBeInTheDocument())
  })

  it('mutates on confirm', async () => {
    const {user} = renderButton(mockPublishedProject)
    const dialog = await openDialog(user)

    const confirmButton = within(dialog).getByRole('button', {
      name: 'Assign DOI',
    })
    await user.click(confirmButton)
    expect(mockMutate).toHaveBeenCalledExactlyOnceWith({
      projectId: 'publishedId',
    })
  })

  it('shows progress while the request is pending', async () => {
    const {user, rerenderButton} = renderButton(mockPublishedProject)
    const dialog = await openDialog(user)

    mockAssignDoiState({isPending: true})
    rerenderButton(mockPublishedProject)
    expect(within(dialog).getByRole('progressbar')).toBeInTheDocument()
    expect(within(dialog).getByRole('button', {name: 'Cancel'})).toBeDisabled()
    expect(
      within(dialog).getByRole('button', {name: 'Assign DOI'}),
    ).toBeDisabled()
  })

  it('shows the request error', async () => {
    const {user, rerenderButton} = renderButton(mockPublishedProject)
    const dialog = await openDialog(user)

    mockAssignDoiState({error: new Error('Request failed')})
    rerenderButton(mockPublishedProject)
    expect(within(dialog).getByText('Request failed')).toBeInTheDocument()
    expect(within(dialog).queryByRole('progressbar')).not.toBeInTheDocument()
  })

  it('closes the dialog once the DOI is assigned', async () => {
    const {user, rerenderButton} = renderButton(mockPublishedProject)
    const dialog = await openDialog(user)

    mockAssignDoiState({isSuccess: true})
    rerenderButton({...mockPublishedProject, doi: {id: '10.1234/abcd'}})
    await waitFor(() => expect(dialog).not.toBeInTheDocument())
  })
})
