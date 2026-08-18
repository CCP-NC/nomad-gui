import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
} from '@testing-library/react'
import {ReactNode} from 'react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {ApiError} from '../../api/ApiProvider'
import {CreateProjectData} from './CreateProjectDialog'
import {useCreateProjectDialog} from './useCreateProjectDialog'

const mocks = vi.hoisted(() => ({
  createProject: vi.fn(),
  editProjectMetadata: vi.fn(),
  fetchQuery: vi.fn(),
  navigate: vi.fn(),
  showError: vi.fn(),
  submit: vi.fn(),
  isAtLimit: false,
}))

vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => mocks.navigate,
}))

vi.mock('../../api/mutations', () => ({
  useCreateProject: () => ({
    isPending: false,
    mutateAsync: mocks.createProject,
  }),
  useEditProjectMetadata: () => ({
    isPending: false,
    mutateAsync: mocks.editProjectMetadata,
  }),
}))

vi.mock('../../api/queries', () => ({
  getProjectOptions: vi.fn(() => ({queryKey: ['project']})),
  getUnpublishedProjectsCountOptions: vi.fn(() => ({
    queryKey: ['projects', 'unpublished-count'],
    queryFn: () => Promise.resolve(0),
  })),
}))

vi.mock('../../api/useApi', () => ({
  __esModule: true,
  default: () => ({get: mocks.fetchQuery}),
}))

vi.mock('../../components/snackbar/useSnackbar', () => ({
  useSnackbar: () => ({showError: mocks.showError}),
}))

vi.mock('../../hooks/useUploadLimit', () => ({
  useUploadLimit: () => ({isAtLimit: mocks.isAtLimit}),
}))

vi.mock('./CreateProjectDialog', () => ({
  default: ({onSubmit}: {onSubmit: (data: CreateProjectData) => void}) => {
    mocks.submit.mockImplementation(onSubmit)
    return null
  },
}))

const createData = (
  overrides: Partial<CreateProjectData> = {},
): CreateProjectData => ({
  projectName: 'My project',
  description: '  A description  ',
  files: [new File(['contents'], 'project.txt', {type: 'text/plain'})],
  collaborators: [
    {
      role: 'coauthor',
      info: {user_id: 'coauthor-id', name: 'Coauthor'},
    },
    {
      role: 'reviewer',
      info: {user_id: 'reviewer-id', name: 'Reviewer'},
    },
    {
      role: 'coauthor',
      info: {name: 'Missing user id'},
    },
  ],
  groups: [
    {
      role: 'coauthor',
      info: {
        group_id: 'coauthor-group-id',
        group_name: 'Coauthor group',
        owner: 'owner-id',
      },
    },
    {
      role: 'reviewer',
      info: {
        group_id: 'reviewer-group-id',
        group_name: 'Reviewer group',
        owner: 'owner-id',
      },
    },
    {
      role: 'reviewer',
      info: {group_id: '', group_name: 'Missing group id', owner: 'owner-id'},
    },
  ],
  ...overrides,
})

function wrapper({children}: {children: ReactNode}) {
  const queryClient = new QueryClient({
    defaultOptions: {queries: {retry: false}},
  })
  queryClient.fetchQuery = mocks.fetchQuery
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}

function renderDialogHook() {
  const hook = renderHook(() => useCreateProjectDialog(), {wrapper})
  render(hook.result.current.dialog)
  return hook
}

function DialogHarness() {
  return useCreateProjectDialog().dialog
}

function OpenDialogHarness() {
  const {open, dialog} = useCreateProjectDialog()
  return (
    <>
      <button onClick={open}>Open</button>
      {dialog}
    </>
  )
}

describe('useCreateProjectDialog', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.isAtLimit = false
    mocks.createProject.mockResolvedValue({upload_id: 'project-id'})
    mocks.editProjectMetadata.mockResolvedValue(undefined)
    mocks.fetchQuery.mockResolvedValue({
      uploads: {
        'project-id': {
          process_status: 'SUCCESS',
          process_running: false,
        },
      },
    })
  })

  it('creates the project, maps collaborators, edits metadata, and navigates', async () => {
    const {result} = renderDialogHook()

    await act(async () => {
      await mocks.submit(createData())
    })

    expect(mocks.createProject).toHaveBeenCalledWith({
      projectName: 'My project',
      files: expect.any(Array),
    })
    expect(mocks.fetchQuery).toHaveBeenCalledWith(
      expect.objectContaining({staleTime: 0}),
    )
    expect(mocks.editProjectMetadata).toHaveBeenCalledWith({
      projectId: 'project-id',
      edit: {
        metadata: {
          description: 'A description',
          coauthors: ['coauthor-id'],
          reviewers: ['reviewer-id'],
          coauthor_groups: ['coauthor-group-id'],
          reviewer_groups: ['reviewer-group-id'],
        },
      },
    })
    expect(mocks.navigate).toHaveBeenCalledWith({
      to: '/projects/$projectId',
      params: {projectId: 'project-id'},
    })
    expect(result.current.isProcessing).toBe(false)
  })

  it('does not edit metadata when no description or collaborators are supplied', async () => {
    const {result} = renderDialogHook()

    await act(async () => {
      await mocks.submit(
        createData({description: '   ', collaborators: [], groups: []}),
      )
    })

    expect(mocks.editProjectMetadata).not.toHaveBeenCalled()
    expect(mocks.navigate).toHaveBeenCalledWith({
      to: '/projects/$projectId',
      params: {projectId: 'project-id'},
    })
    expect(result.current.isProcessing).toBe(false)
  })

  it('reports an error when project creation returns no upload ID', async () => {
    mocks.createProject.mockResolvedValue({})
    const {result} = renderDialogHook()

    await act(async () => {
      await mocks.submit(createData())
    })

    expect(mocks.showError).toHaveBeenCalledWith(
      new Error('Project creation did not return an upload ID.'),
    )
    expect(mocks.fetchQuery).not.toHaveBeenCalled()
    expect(mocks.navigate).not.toHaveBeenCalled()
    expect(result.current.isProcessing).toBe(false)
  })

  it('reports processing failures and still navigates to the created project', async () => {
    mocks.fetchQuery.mockResolvedValue({
      uploads: {
        'project-id': {
          process_status: 'FAILURE',
          process_running: false,
          last_status_message: 'Processing failed',
        },
      },
    })
    const {result} = renderDialogHook()

    await act(async () => {
      await mocks.submit(createData())
    })

    expect(mocks.showError).toHaveBeenCalledWith(new Error('Processing failed'))
    expect(mocks.editProjectMetadata).not.toHaveBeenCalled()
    expect(mocks.navigate).toHaveBeenCalledWith({
      to: '/projects/$projectId',
      params: {projectId: 'project-id'},
    })
    expect(result.current.isProcessing).toBe(false)
  })

  it('shows the upload limit dialog instead of a snackbar when the limit is exceeded', async () => {
    mocks.createProject.mockRejectedValue(
      new ApiError('Limit of unpublished uploads exceeded for user.', 400),
    )
    render(<DialogHarness />, {wrapper})

    await act(async () => {
      await mocks.submit(createData())
    })

    expect(mocks.showError).not.toHaveBeenCalled()
    expect(mocks.navigate).not.toHaveBeenCalled()
    expect(
      screen.getByText(/You've hit your max unpublished uploads/i),
    ).toBeInTheDocument()
  })

  it('proactively shows the upload limit dialog on open() without calling the API', () => {
    mocks.isAtLimit = true
    render(<OpenDialogHarness />, {wrapper})

    fireEvent.click(screen.getByText('Open'))

    expect(mocks.createProject).not.toHaveBeenCalled()
    expect(
      screen.getByText(/You've hit your max unpublished uploads/i),
    ).toBeInTheDocument()
  })
})
