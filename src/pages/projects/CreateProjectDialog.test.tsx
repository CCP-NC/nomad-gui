import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {act, fireEvent, render, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {useCreateProjectDialog} from './useCreateProjectDialog'

const mockNavigate = vi.fn()
const mockPost = vi.fn()
const mockPut = vi.fn()
const mockGraph = vi.fn()
const mockShowError = vi.fn()

vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => mockNavigate,
}))

vi.mock('../../api/useApi', () => ({
  __esModule: true,
  default: () => ({
    post: mockPost,
    put: mockPut,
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
      {
        user_id: 'coauthor-id',
        name: 'Coauthor User',
        username: 'coauthor',
        affiliation: 'Org',
      },
      {
        user_id: 'reviewer-id',
        name: 'Reviewer User',
        username: 'reviewer',
        affiliation: 'Org',
      },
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
      )
      expect(mockPost).toHaveBeenNthCalledWith(
        2,
        'uploads/new-project-id/edit?wait_for_processing=true',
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
    expect(mockPut).toHaveBeenCalledWith(
      'uploads/new-project-id/raw/',
      expect.any(FormData),
      {onUploadProgress: expect.any(Function)},
      {
        overwrite_if_exists: undefined,
        trigger_processing: undefined,
        auto_decompress: undefined,
      },
    )
    const formData = mockPut.mock.calls[0][1] as FormData
    expect(formData.getAll('file')).toEqual(files)
    expect(mockPost.mock.invocationCallOrder[1]).toBeLessThan(
      mockPut.mock.invocationCallOrder[0],
    )
    expect(mockShowError).not.toHaveBeenCalled()
  })

  it('keeps the dialog open until the project is created', async () => {
    let finishCreate: (value: {upload_id: string}) => void = () => {}
    mockPost.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          finishCreate = resolve
        }),
    )
    mockPost.mockResolvedValue({upload_id: 'new-project-id'})
    renderComponent()

    await userEvent.click(screen.getByRole('button', {name: /new project/i}))
    await userEvent.type(screen.getByLabelText(/project name/i), 'My project')
    await userEvent.type(screen.getByLabelText('Description'), 'A description')
    await userEvent.click(screen.getByRole('button', {name: 'Create'}))

    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByLabelText(/project name/i)).toHaveValue('My project')
    expect(
      screen.getByRole('progressbar', {name: 'Project creation progress'}),
    ).not.toHaveAttribute('aria-valuenow')
    expect(screen.getByText('Creating project\u2026')).toBeInTheDocument()

    await act(async () => {
      finishCreate({upload_id: 'new-project-id'})
    })
    await waitFor(() => {
      expect(mockPost).toHaveBeenNthCalledWith(
        2,
        'uploads/new-project-id/edit?wait_for_processing=true',
        {metadata: {description: 'A description'}},
        undefined,
      )
    })
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
    expect(mockNavigate).toHaveBeenCalledWith({
      to: '/projects/$projectId',
      params: {projectId: 'new-project-id'},
    })
  })

  it('keeps the dialog open until file transfer finishes', async () => {
    let finishUpload: () => void = () => {}
    mockPost.mockResolvedValue({upload_id: 'new-project-id'})
    mockPut.mockImplementationOnce(
      () =>
        new Promise<void>((resolve) => {
          finishUpload = resolve
        }),
    )
    renderComponent()

    await userEvent.click(screen.getByRole('button', {name: /new project/i}))
    await userEvent.type(screen.getByLabelText(/project name/i), 'My project')
    await userEvent.upload(
      screen.getByLabelText('Project files'),
      new File(['contents'], 'project.txt', {type: 'text/plain'}),
    )
    await userEvent.click(screen.getByRole('button', {name: 'Create'}))

    await waitFor(() => expect(mockPut).toHaveBeenCalledOnce())
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(mockNavigate).not.toHaveBeenCalled()

    const {onUploadProgress} = mockPut.mock.calls[0][2]
    await act(async () => {
      onUploadProgress({loaded: 40, total: 100})
    })
    expect(
      screen.getByRole('progressbar', {name: 'Project creation progress'}),
    ).toHaveAttribute('aria-valuenow', '40')
    expect(screen.getByText('Uploading 1 file\u2026 (40%)')).toBeInTheDocument()

    await act(async () => {
      onUploadProgress({loaded: 100, total: 100})
    })
    expect(
      screen.getByText('Uploading 1 file\u2026 (100%)'),
    ).toBeInTheDocument()

    await act(async () => {
      finishUpload()
    })

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      expect(mockNavigate).toHaveBeenCalledWith({
        to: '/projects/$projectId',
        params: {projectId: 'new-project-id'},
      })
    })
  })

  it('preserves the form and reports a create error once', async () => {
    mockPost.mockRejectedValueOnce(new Error('Creation failed'))
    renderComponent()

    await userEvent.click(screen.getByRole('button', {name: /new project/i}))
    await userEvent.type(screen.getByLabelText(/project name/i), 'My project')
    await userEvent.type(screen.getByLabelText('Description'), 'Keep this')
    await userEvent.upload(
      screen.getByLabelText('Project files'),
      new File(['contents'], 'keep.txt', {type: 'text/plain'}),
    )
    await userEvent.click(screen.getByRole('button', {name: 'Create'}))

    await waitFor(() => expect(mockShowError).toHaveBeenCalledOnce())
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByLabelText(/project name/i)).toHaveValue('My project')
    expect(screen.getByLabelText('Description')).toHaveValue('Keep this')
    expect(screen.getByText('keep.txt')).toBeInTheDocument()
    expect(mockNavigate).not.toHaveBeenCalled()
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
        name: 'Coauthor User (coauthor · Org)',
      }),
    )
    expect(screen.getByText('Coauthor User')).toBeInTheDocument()

    await userEvent.click(screen.getByLabelText('Role'))
    await userEvent.click(screen.getByRole('option', {name: 'Reviewer'}))
    await userEvent.type(userSearch, 'Reviewer')
    await userEvent.click(
      await screen.findByRole('option', {
        name: 'Reviewer User (reviewer · Org)',
      }),
    )

    expect(screen.getByText('Reviewer User')).toBeInTheDocument()
    const rowRoleSelects = screen.getAllByRole('combobox').slice(2)
    expect(rowRoleSelects[0]).toHaveTextContent('Coauthor')
    expect(rowRoleSelects[1]).toHaveTextContent('Reviewer')
    await userEvent.click(rowRoleSelects[0])
    await userEvent.click(screen.getByRole('option', {name: 'Reviewer'}))
    expect(rowRoleSelects[0]).toHaveTextContent('Reviewer')
    await userEvent.click(screen.getByTestId('delete-user-reviewer-id'))
    expect(screen.queryByText('Reviewer User')).not.toBeInTheDocument()
    await userEvent.type(userSearch, 'Reviewer')
    await userEvent.click(
      await screen.findByRole('option', {
        name: 'Reviewer User (reviewer · Org)',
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
        'uploads/new-project-id/edit?wait_for_processing=true',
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
