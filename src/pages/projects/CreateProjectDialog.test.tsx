import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {fireEvent, render, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {useCreateProjectDialog} from './useCreateProjectDialog'

const mockNavigate = vi.fn()
const mockPost = vi.fn()
const mockGraph = vi.fn()
const mockShowError = vi.fn()

vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => mockNavigate,
}))

vi.mock('../../api/useApi', () => ({
  __esModule: true,
  default: () => ({
    post: mockPost,
    graph: mockGraph,
  }),
}))

vi.mock('../../components/snackbar/useSnackbar', () => ({
  useSnackbar: () => ({
    showError: mockShowError,
  }),
}))

vi.mock('../../hooks/useUserSearch', () => ({
  useUserSearch: () => ({
    suggestions: [
      {user_id: 'coauthor-id', name: 'Coauthor User', affiliation: 'Org'},
      {user_id: 'reviewer-id', name: 'Reviewer User', affiliation: 'Org'},
    ],
    searching: false,
    setQuery: vi.fn(),
  }),
}))

vi.mock('../../hooks/useGroupSearch', () => ({
  useGroupSearch: () => ({
    suggestions: [
      {group_id: 'coauthor-group-id', group_name: 'Coauthor Group'},
      {group_id: 'reviewer-group-id', group_name: 'Reviewer Group'},
    ],
    searching: false,
    setQuery: vi.fn(),
  }),
}))

const queryClient = new QueryClient({
  defaultOptions: {mutations: {retry: false}},
})

const renderComponent = () =>
  render(
    <QueryClientProvider client={queryClient}>
      <TestCreateProjectDialog />
    </QueryClientProvider>,
  )

function TestCreateProjectDialog() {
  const {open, dialog} = useCreateProjectDialog()

  return (
    <>
      <button onClick={open}>New Project</button>
      {dialog}
    </>
  )
}

describe('CreateProjectDialog', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('creates project and navigates on success', async () => {
    mockPost.mockResolvedValue({upload_id: 'new-project-id'})
    mockGraph.mockResolvedValue({
      uploads: {
        'new-project-id': {
          process_status: 'SUCCESS',
          process_running: false,
        },
      },
    })

    renderComponent()

    await userEvent.click(screen.getByRole('button', {name: /new project/i}))
    expect(
      screen.getByText(
        'Add project name, attach files, and invite collaborators',
      ),
    ).toBeInTheDocument()
    expect(screen.getByLabelText(/project name/i)).toHaveFocus()
    await userEvent.type(screen.getByLabelText(/project name/i), 'My project')
    await userEvent.type(
      screen.getByLabelText('Description'),
      'A project description',
    )
    const files = [
      new File(['first'], 'first.txt', {type: 'text/plain'}),
      new File(['second'], 'second.txt', {type: 'text/plain'}),
    ]
    await userEvent.upload(screen.getByLabelText('Project files'), files)
    await waitFor(() => {
      expect(screen.getByText(/2 files selected/)).toBeInTheDocument()
    })
    await userEvent.click(screen.getByRole('button', {name: 'Create'}))

    await waitFor(() => {
      expect(mockPost).toHaveBeenNthCalledWith(
        1,
        'uploads?upload_name=My%20project',
        expect.any(FormData),
        {onUploadProgress: undefined},
      )
      expect(mockPost).toHaveBeenNthCalledWith(
        2,
        'uploads/new-project-id/edit?wait_for_processing=false',
        {
          metadata: {
            description: 'A project description',
          },
        },
        undefined,
      )
      expect(mockNavigate).toHaveBeenCalledWith({
        to: '/projects/$projectId',
        params: {projectId: 'new-project-id'},
      })
    })
    const formData = mockPost.mock.calls[0][1] as FormData
    expect(formData.getAll('file')).toEqual(files)
    expect(mockShowError).not.toHaveBeenCalled()
  })

  it('adds files dropped into the dialog', async () => {
    mockPost.mockResolvedValue({upload_id: 'new-project-id'})

    renderComponent()

    await userEvent.click(screen.getByRole('button', {name: /new project/i}))
    const files = [
      new File(['first'], 'first.txt', {type: 'text/plain'}),
      new File(['second'], 'second.txt', {type: 'text/plain'}),
    ]
    fireEvent.drop(screen.getByLabelText('Project files').parentElement!, {
      dataTransfer: {
        files,
        items: files.map((file) => ({
          kind: 'file',
          type: file.type,
          getAsFile: () => file,
        })),
        types: ['Files'],
      },
    })

    await waitFor(() => {
      expect(screen.getByText(/2 files selected/)).toBeInTheDocument()
    })
  })

  it('adds users and groups with their selected roles', async () => {
    mockPost.mockResolvedValue({upload_id: 'new-project-id'})
    mockGraph.mockResolvedValue({
      uploads: {
        'new-project-id': {
          process_status: 'SUCCESS',
          process_running: false,
        },
      },
    })

    renderComponent()

    await userEvent.click(screen.getByRole('button', {name: /new project/i}))
    await userEvent.type(screen.getByLabelText(/project name/i), 'My project')

    await userEvent.click(screen.getByRole('tab', {name: 'Add group'}))
    expect(
      screen.getByRole('combobox', {name: 'Search groups by name'}),
    ).toBeInTheDocument()
    await userEvent.click(screen.getByRole('tab', {name: 'Add user'}))

    const userSearch = screen.getByRole('combobox', {
      name: 'Search users by username',
    })
    await userEvent.type(userSearch, 'Coauthor')
    await userEvent.click(
      await screen.findByRole('option', {
        name: 'Coauthor User (Org)',
      }),
    )
    expect(screen.getByText('Coauthor User')).toBeInTheDocument()

    await userEvent.click(screen.getByLabelText('Role'))
    await userEvent.click(screen.getByRole('option', {name: 'Reviewer'}))
    await userEvent.type(userSearch, 'Reviewer')
    await userEvent.click(
      await screen.findByRole('option', {
        name: 'Reviewer User (Org)',
      }),
    )

    expect(screen.getByText('Reviewer User')).toBeInTheDocument()
    const rowRoleSelects = screen.getAllByRole('combobox').slice(2)
    expect(rowRoleSelects[1]).toHaveTextContent('Reviewer')
    await userEvent.click(rowRoleSelects[0])
    await userEvent.click(screen.getByRole('option', {name: 'Reviewer'}))
    expect(rowRoleSelects[0]).toHaveTextContent('Reviewer')
    await userEvent.click(
      screen.getByRole('button', {name: 'Remove Reviewer User'}),
    )
    expect(screen.queryByText('Reviewer User')).not.toBeInTheDocument()
    await userEvent.type(userSearch, 'Reviewer')
    await userEvent.click(
      await screen.findByRole('option', {
        name: 'Reviewer User (Org)',
      }),
    )

    await userEvent.click(screen.getByRole('tab', {name: 'Add group'}))
    await userEvent.click(screen.getByLabelText('Role'))
    await userEvent.click(screen.getByRole('option', {name: 'Coauthor'}))
    const groupSearch = screen.getByRole('combobox', {
      name: 'Search groups by name',
    })
    await userEvent.type(groupSearch, 'Coauthor')
    await userEvent.click(
      await screen.findByRole('option', {name: 'Coauthor Group'}),
    )

    await userEvent.click(screen.getByLabelText('Role'))
    await userEvent.click(screen.getByRole('option', {name: 'Reviewer'}))
    await userEvent.type(groupSearch, 'Reviewer')
    await userEvent.click(
      await screen.findByRole('option', {name: 'Reviewer Group'}),
    )

    expect(screen.getByText('Coauthor User')).toBeInTheDocument()
    expect(screen.getByText('Reviewer User')).toBeInTheDocument()
    expect(screen.getByText('Coauthor Group')).toBeInTheDocument()
    expect(screen.getByText('Reviewer Group')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', {name: 'Create'}))

    await waitFor(() => {
      expect(mockPost).toHaveBeenNthCalledWith(
        2,
        'uploads/new-project-id/edit?wait_for_processing=false',
        {
          metadata: {
            reviewers: ['coauthor-id', 'reviewer-id'],
            coauthor_groups: ['coauthor-group-id'],
            reviewer_groups: ['reviewer-group-id'],
          },
        },
        undefined,
      )
    })
  })

  it('filters duplicate files from the selection', async () => {
    renderComponent()

    await userEvent.click(screen.getByRole('button', {name: /new project/i}))
    const file = new File(['contents'], 'file.txt', {type: 'text/plain'})
    const input = screen.getByLabelText('Project files')
    await userEvent.upload(input, file)
    await userEvent.upload(input, file)

    await waitFor(() => {
      expect(screen.getByText(/1 file selected/)).toBeInTheDocument()
    })
    expect(screen.getAllByText('file.txt')).toHaveLength(1)
  })

  it('shows backend error via snackbar helper when project creation fails', async () => {
    const backendError = new Error(
      'The maximum number of uploads has been reached. Limit of 20 uploads.',
    )
    mockPost.mockRejectedValue(backendError)

    renderComponent()

    await userEvent.click(screen.getByRole('button', {name: /new project/i}))
    await userEvent.type(screen.getByLabelText(/project name/i), 'My project')
    await userEvent.click(screen.getByRole('button', {name: 'Create'}))

    await waitFor(() => {
      expect(mockShowError).toHaveBeenCalledWith(backendError)
    })
    expect(mockNavigate).not.toHaveBeenCalled()
  })

  it('shows generic error via snackbar helper for other failures', async () => {
    const error = new Error('Internal server error')
    mockPost.mockRejectedValue(error)

    renderComponent()

    await userEvent.click(screen.getByRole('button', {name: /new project/i}))
    await userEvent.type(screen.getByLabelText(/project name/i), 'My project')
    await userEvent.click(screen.getByRole('button', {name: 'Create'}))

    await waitFor(() => {
      expect(mockShowError).toHaveBeenCalledWith(error)
    })
  })
})
