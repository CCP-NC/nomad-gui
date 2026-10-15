import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
} from '@testing-library/react'
import {ReactNode} from 'react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {ApiError} from '../../api/ApiProvider'
import {CreateProjectData} from './CreateProjectDialog'
import {useCreateProjectDialog} from './useCreateProjectDialog'

const mocks = vi.hoisted(() => ({
  createProject: vi.fn(),
  editProjectMetadata: vi.fn(),
  uploadFiles: vi.fn(),
  navigate: vi.fn(),
  showError: vi.fn(),
  showSnackbar: vi.fn(),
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
  useFileUpload: () => ({
    isPending: false,
    mutateAsync: mocks.uploadFiles,
  }),
}))

vi.mock('../../components/snackbar/useSnackbar', () => ({
  useSnackbar: () => ({
    showError: mocks.showError,
    showSnackbar: mocks.showSnackbar,
  }),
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
    mocks.uploadFiles.mockResolvedValue(undefined)
  })

  it('creates the project, maps collaborators, edits metadata, and navigates', async () => {
    const {result} = renderDialogHook()

    await act(async () => {
      await mocks.submit(createData())
    })

    expect(mocks.createProject).toHaveBeenCalledWith({
      projectName: 'My project',
    })
    expect(mocks.editProjectMetadata).toHaveBeenCalledWith({
      projectId: 'project-id',
      waitForProcessing: true,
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
    expect(mocks.uploadFiles).toHaveBeenCalledWith({
      projectId: 'project-id',
      targetPath: '',
      files: expect.any(Array),
      onUploadProgress: expect.any(Function),
    })
    expect(mocks.editProjectMetadata.mock.invocationCallOrder[0]).toBeLessThan(
      mocks.uploadFiles.mock.invocationCallOrder[0],
    )
    expect(mocks.navigate).toHaveBeenCalledWith({
      to: '/projects/$projectId',
      params: {projectId: 'project-id'},
    })
    expect(result.current.isCreating).toBe(false)
  })

  it('waits for collaborators to be saved before uploading files', async () => {
    let finishEdit: () => void = () => {}
    mocks.editProjectMetadata.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          finishEdit = resolve
        }),
    )
    renderDialogHook()

    let submission: Promise<void>
    await act(async () => {
      submission = mocks.submit(createData())
      await Promise.resolve()
      await Promise.resolve()
    })

    expect(mocks.editProjectMetadata).toHaveBeenCalledOnce()
    expect(mocks.uploadFiles).not.toHaveBeenCalled()
    await act(async () => {
      finishEdit()
      await submission!
    })
    expect(mocks.uploadFiles).toHaveBeenCalledOnce()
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
    expect(result.current.isCreating).toBe(false)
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
    expect(mocks.navigate).not.toHaveBeenCalled()
    expect(result.current.isCreating).toBe(false)
  })

  it('stays on the current page and offers the created project if metadata fails', async () => {
    mocks.editProjectMetadata.mockRejectedValue(new Error('Edit failed'))
    const {result} = renderDialogHook()

    await act(async () => {
      await mocks.submit(createData())
    })

    expect(mocks.uploadFiles).not.toHaveBeenCalled()
    expect(mocks.navigate).not.toHaveBeenCalled()
    expect(mocks.showSnackbar).toHaveBeenCalledWith(expect.anything(), {
      variant: 'error',
      duration: 10000,
    })
    expect(result.current.isCreating).toBe(false)

    render(mocks.showSnackbar.mock.calls[0][0])
    expect(
      screen.getByText(/failed to save project details: Edit failed/),
    ).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', {name: 'Open project'}))
    expect(mocks.navigate).toHaveBeenCalledWith({
      to: '/projects/$projectId',
      params: {projectId: 'project-id'},
    })
  })

  it('does not navigate when the file transfer fails', async () => {
    mocks.uploadFiles.mockRejectedValue(new Error('Upload failed'))
    renderDialogHook()

    await act(async () => {
      await mocks.submit(createData())
    })

    expect(mocks.editProjectMetadata).toHaveBeenCalledOnce()
    expect(mocks.navigate).not.toHaveBeenCalled()
    expect(mocks.showSnackbar).toHaveBeenCalledWith(expect.anything(), {
      variant: 'error',
      duration: 10000,
    })

    render(mocks.showSnackbar.mock.calls[0][0])
    expect(
      screen.getByText(/failed to upload project files: Upload failed/),
    ).toBeInTheDocument()
  })

  it('waits for the file transfer before navigating to the processing project', async () => {
    let finishUpload: () => void = () => {}
    mocks.uploadFiles.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          finishUpload = resolve
        }),
    )
    const {result} = renderDialogHook()

    await act(async () => {
      void mocks.submit(createData())
    })

    expect(mocks.editProjectMetadata).toHaveBeenCalledOnce()
    await waitFor(() => expect(mocks.uploadFiles).toHaveBeenCalledOnce())
    expect(mocks.navigate).not.toHaveBeenCalled()
    expect(result.current.isCreating).toBe(true)

    await act(async () => {
      finishUpload()
    })

    expect(mocks.navigate).toHaveBeenCalledWith({
      to: '/projects/$projectId',
      params: {projectId: 'project-id'},
    })
    expect(result.current.isCreating).toBe(false)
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
