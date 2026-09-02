import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import {makeTestFile} from '../utils/utils'
import {ApiError} from './ApiProvider'
import {
  buildActionAssetUploadFormData,
  useArchiveEdit,
  useCopyOrMoveFileOrFolder,
  useCreateNewFolder,
  useCreatePersonalAccessToken,
  useCreateProject,
  useDeleteFile,
  useDeleteProject,
  useEditProjectMetadata,
  useFileUpload,
  useOwnership,
  useProjectProcess,
  useProjectStopProcessing,
  useRenameFileOrFolder,
  useRevokePersonalAccessToken,
  useRotatePersonalAccessToken,
} from './mutations'
import {queryKeys} from './queryKeys'

const mockGet = vi.fn()
const mockPut = vi.fn()
const mockPost = vi.fn()
const mockDelete = vi.fn()
const mockInvalidateQueries = vi.fn()
const {mockInvalidateSchemaRuntimeForUpload} = vi.hoisted(() => ({
  mockInvalidateSchemaRuntimeForUpload: vi.fn(),
}))
const {mockPruneLocalItem} = vi.hoisted(() => ({
  mockPruneLocalItem: vi.fn(),
}))
const mockShowError = vi.fn()
const mockShowSnackbar = vi.fn()

vi.mock('@tanstack/react-query', () => ({
  useMutation: (options: unknown) => options,
  useQueryClient: () => ({
    invalidateQueries: mockInvalidateQueries,
  }),
}))

vi.mock('./useApi', () => ({
  __esModule: true,
  default: () => ({
    get: mockGet,
    put: mockPut,
    post: mockPost,
    delete: mockDelete,
  }),
}))

vi.mock('../utils/schemaPackages', () => ({
  invalidateSchemaRuntimeForUpload: mockInvalidateSchemaRuntimeForUpload,
}))

vi.mock('../components/userStorage/usePruneLocalItem', () => ({
  usePruneLocalItem: () => mockPruneLocalItem,
}))

vi.mock('../components/snackbar/useSnackbar', () => ({
  useSnackbar: () => ({
    showError: mockShowError,
    showSnackbar: mockShowSnackbar,
  }),
}))

describe('PAT mutations', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('archive edit clears saved changes before invalidating queries', async () => {
    const onSaveConfirmed = vi.fn()
    mockPost.mockResolvedValue({ok: true})

    const mutation = useArchiveEdit('entry-1', {
      onSaveConfirmed,
    }) as unknown as {
      mutationFn: (payload: unknown) => Promise<unknown>
      onSuccess?: (
        data: unknown,
        variables: unknown,
        context: unknown,
      ) => Promise<void>
    }

    await expect(
      mutation.mutationFn([
        {path: 'data/pub_chem_id', new_value: 2519},
      ] as never),
    ).resolves.toEqual({ok: true})

    expect(mockPost).toHaveBeenCalledWith('entries/entry-1/edit', {
      changes: [{path: 'data/pub_chem_id', new_value: 2519}],
    })

    await mutation.onSuccess?.(
      undefined as never,
      undefined as never,
      undefined as never,
    )
    expect(onSaveConfirmed.mock.invocationCallOrder[0]).toBeLessThan(
      mockInvalidateQueries.mock.invocationCallOrder[0],
    )
    expect(mockInvalidateQueries).toHaveBeenCalledWith({
      queryKey: ['archive', 'entry-1'],
    })
    expect(mockInvalidateQueries).toHaveBeenCalledWith({
      queryKey: ['entry', 'entry-1'],
    })
  })

  it('create PAT posts payload and invalidates PAT queries', async () => {
    type CreateMutationTestShape = {
      mutationFn: (payload: unknown) => Promise<unknown>
      onSuccess?: (data: unknown, variables: unknown, context: unknown) => void
      onError?: (error: unknown, variables: unknown, context: unknown) => void
    }
    const payload = {
      metadata: {
        name: 'token',
        scopes: ['entries:read'],
      },
      expires_in_days: 30,
    }
    const response = {raw_token: 'nomad_pat_abc'}
    mockPost.mockResolvedValue(response)

    const mutation =
      useCreatePersonalAccessToken() as unknown as CreateMutationTestShape

    await expect(mutation.mutationFn(payload as never)).resolves.toEqual(
      response,
    )
    expect(mockPost).toHaveBeenCalledWith('auth/pats', payload)

    mutation.onSuccess?.(
      response as never,
      payload as never,
      undefined as never,
    )
    expect(mockInvalidateQueries).toHaveBeenCalledWith({
      queryKey: ['personal-access-tokens'],
    })
  })

  it('create PAT forwards errors to snackbar helper', () => {
    const error = new Error('boom')
    const mutation = useCreatePersonalAccessToken() as unknown as {
      onError?: (error: unknown, variables: unknown, context: unknown) => void
    }

    mutation.onError?.(error, undefined as never, undefined as never)

    expect(mockShowError).toHaveBeenCalledWith(error)
  })

  it('rotate PAT calls rotate endpoint and invalidates PAT queries', async () => {
    type RotateMutationTestShape = {
      mutationFn: (patId: string) => Promise<unknown>
      onSuccess?: (data: unknown, variables: unknown, context: unknown) => void
      onError?: (error: unknown, variables: unknown, context: unknown) => void
    }
    const patId = 'pat-123'
    const response = {raw_token: 'nomad_pat_rotated'}
    mockPost.mockResolvedValue(response)

    const mutation =
      useRotatePersonalAccessToken() as unknown as RotateMutationTestShape

    await expect(mutation.mutationFn(patId)).resolves.toEqual(response)
    expect(mockPost).toHaveBeenCalledWith(`auth/pats/${patId}/rotate`)

    mutation.onSuccess?.(response as never, patId as never, undefined as never)
    expect(mockInvalidateQueries).toHaveBeenCalledWith({
      queryKey: ['personal-access-tokens'],
    })
  })

  it('rotate PAT forwards errors to snackbar helper', () => {
    const error = new Error('boom')
    const mutation = useRotatePersonalAccessToken() as unknown as {
      onError?: (error: unknown, variables: unknown, context: unknown) => void
    }

    mutation.onError?.(error, undefined as never, undefined as never)

    expect(mockShowError).toHaveBeenCalledWith(error)
  })

  it('revoke PAT deletes token, invalidates queries, and shows success snackbar', async () => {
    type RevokeMutationTestShape = {
      mutationFn: (patId: string) => Promise<void>
      onSuccess?: (data: unknown, variables: unknown, context: unknown) => void
      onError?: (error: unknown, variables: unknown, context: unknown) => void
    }
    const patId = 'pat-123'
    mockDelete.mockResolvedValue(undefined)

    const mutation =
      useRevokePersonalAccessToken() as unknown as RevokeMutationTestShape

    await expect(mutation.mutationFn(patId)).resolves.toBeUndefined()
    expect(mockDelete).toHaveBeenCalledWith(`auth/pats/${patId}`)

    mutation.onSuccess?.(undefined as never, patId as never, undefined as never)
    expect(mockInvalidateQueries).toHaveBeenCalledWith({
      queryKey: ['personal-access-tokens'],
    })
    expect(mockShowSnackbar).toHaveBeenCalledWith('Token revoked', {
      variant: 'success',
    })
  })

  it('revoke PAT forwards errors to snackbar helper', () => {
    const error = new Error('boom')
    const mutation = useRevokePersonalAccessToken() as unknown as {
      onError?: (error: unknown, variables: unknown, context: unknown) => void
    }

    mutation.onError?.(error, undefined as never, undefined as never)

    expect(mockShowError).toHaveBeenCalledWith(error)
  })
})

describe('project schema invalidation mutations', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('invalidates schema runtime state when project processing starts', async () => {
    mockPost.mockResolvedValue({ok: true})

    const mutation = useProjectProcess('upload-1') as unknown as {
      mutationFn: () => Promise<unknown>
      onSuccess?: () => void
    }

    await expect(mutation.mutationFn()).resolves.toEqual({ok: true})
    expect(mockPost).toHaveBeenCalledWith('/uploads/upload-1/action/process')

    mutation.onSuccess?.()
    expect(mockInvalidateSchemaRuntimeForUpload).toHaveBeenCalledWith(
      'upload-1',
    )
    expect(mockInvalidateQueries).toHaveBeenCalledWith({
      queryKey: ['project', 'upload-1'],
    })
    expect(mockInvalidateQueries).toHaveBeenCalledWith({
      queryKey: ['entry-schemas', 'uploaded'],
    })
  })

  it('invalidates schema runtime state after file upload', async () => {
    const file = makeTestFile('schema.archive.yaml')
    mockPut.mockResolvedValue({upload_id: 'upload-1'})

    const mutation = useFileUpload('upload-1') as unknown as {
      mutationFn: (payload: {
        targetPath: string
        files: File[]
        overwriteIfExists?: boolean
      }) => Promise<unknown>
      onSuccess?: () => void
    }

    await expect(
      mutation.mutationFn({
        targetPath: '',
        files: [file],
        overwriteIfExists: true,
      }),
    ).resolves.toEqual({upload_id: 'upload-1'})
    expect(mockPut).toHaveBeenCalledWith(
      'uploads/upload-1/raw/',
      expect.any(FormData),
      {onUploadProgress: undefined},
      {overwrite_if_exists: true},
    )

    mutation.onSuccess?.()
    expect(mockInvalidateSchemaRuntimeForUpload).toHaveBeenCalledWith(
      'upload-1',
    )
    expect(mockInvalidateQueries).toHaveBeenCalledWith({
      queryKey: ['project', 'upload-1'],
    })
    expect(mockInvalidateQueries).toHaveBeenCalledWith({
      queryKey: ['entry-schemas', 'uploaded'],
    })
  })

  it('invalidates schema runtime state when project processing is stopped', async () => {
    mockPost.mockResolvedValue({ok: true})

    const mutation = useProjectStopProcessing('upload-1') as unknown as {
      mutationFn: () => Promise<unknown>
      onSuccess?: () => void
    }

    await expect(mutation.mutationFn()).resolves.toEqual({ok: true})
    expect(mockPost).toHaveBeenCalledWith(
      '/uploads/upload-1/action/stop-processing',
    )

    mutation.onSuccess?.()
    expect(mockInvalidateSchemaRuntimeForUpload).toHaveBeenCalledWith(
      'upload-1',
    )
    expect(mockInvalidateQueries).toHaveBeenCalledWith({
      queryKey: ['project', 'upload-1'],
    })
    expect(mockInvalidateQueries).toHaveBeenCalledWith({
      queryKey: ['entry-schemas', 'uploaded'],
    })
  })

  it('invalidates schema runtime state after deleting a file', async () => {
    mockDelete.mockResolvedValue({ok: true})

    const mutation = useDeleteFile('upload-1') as unknown as {
      mutationFn: (payload: {filePath: string}) => Promise<unknown>
      onSuccess?: () => void
    }

    await expect(
      mutation.mutationFn({filePath: 'raw/schema.archive.yaml'}),
    ).resolves.toEqual({
      ok: true,
    })
    expect(mockDelete).toHaveBeenCalledWith(
      'uploads/upload-1/raw/schema.archive.yaml',
    )

    mutation.onSuccess?.()
    expect(mockInvalidateSchemaRuntimeForUpload).toHaveBeenCalledWith(
      'upload-1',
    )
    expect(mockInvalidateQueries).toHaveBeenCalledWith({
      queryKey: ['project', 'upload-1'],
    })
    expect(mockInvalidateQueries).toHaveBeenCalledWith({
      queryKey: ['entry-schemas', 'uploaded'],
    })
  })

  it('invalidates schema runtime state after renaming a file', async () => {
    const afterSuccess = vi.fn()
    mockPut.mockResolvedValue({ok: true})

    const mutation = useRenameFileOrFolder('upload-1') as unknown as {
      mutationFn: (payload: {
        path: string
        oldName: string
        newName: string
        afterSuccess: () => void
      }) => Promise<void>
    }

    await mutation.mutationFn({
      path: 'raw/schema.archive.yaml',
      oldName: 'schema.archive.yaml',
      newName: 'renamed.archive.yaml',
      afterSuccess,
    })

    expect(mockPut).toHaveBeenCalledWith(
      '/uploads/upload-1/raw/raw',
      undefined,
      undefined,
      {
        copy_or_move: 'move',
        file_name: 'renamed.archive.yaml',
        copy_or_move_source_path: 'raw/schema.archive.yaml',
        trigger_processing: true,
      },
    )
    expect(mockInvalidateSchemaRuntimeForUpload).toHaveBeenCalledWith(
      'upload-1',
    )
    expect(mockInvalidateQueries).toHaveBeenCalledWith({
      queryKey: ['project', 'upload-1'],
    })
    expect(mockInvalidateQueries).toHaveBeenCalledWith({
      queryKey: ['entry-schemas', 'uploaded'],
    })
    expect(afterSuccess).toHaveBeenCalled()
  })

  it('forwards triggerProcessing=false when uploading without auto reprocessing', async () => {
    const file = makeTestFile('schema.archive.yaml', '', 'schema')
    Object.defineProperty(file, 'webkitRelativePath', {value: ''})
    mockPut.mockResolvedValue({upload_id: 'upload-1'})

    const mutation = useFileUpload('upload-1') as unknown as {
      mutationFn: (payload: {
        targetPath: string
        files: File[]
        overwriteIfExists?: boolean
        triggerProcessing?: boolean
      }) => Promise<unknown>
    }

    await expect(
      mutation.mutationFn({
        targetPath: '',
        files: [file],
        overwriteIfExists: false,
        triggerProcessing: false,
      }),
    ).resolves.toEqual({upload_id: 'upload-1'})

    expect(mockPut).toHaveBeenCalledWith(
      'uploads/upload-1/raw/?trigger_processing=false',
      expect.any(FormData),
      {onUploadProgress: undefined},
      {overwrite_if_exists: false, trigger_processing: false},
    )
  })
})

describe('useCreateProject', () => {
  type CreateProjectMutationTestShape = {
    mutationFn: (params?: {
      files?: File[]
      onUploadProgress?: (event: {loaded: number; total?: number}) => void
    }) => Promise<unknown>
    onSuccess?: () => void
    onError?: (error: unknown, variables: unknown, context: unknown) => void
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('creates an empty project with a plain POST when no files are given', async () => {
    mockPost.mockResolvedValue({upload_id: 'upload-1'})

    const mutation =
      useCreateProject() as unknown as CreateProjectMutationTestShape

    await expect(mutation.mutationFn()).resolves.toEqual({
      upload_id: 'upload-1',
    })
    expect(mockPost).toHaveBeenCalledWith('uploads')

    mutation.onSuccess?.()
    expect(mockInvalidateQueries).toHaveBeenCalledWith({queryKey: ['projects']})
  })

  it('creates the project and uploads files in a single POST when files are given', async () => {
    const file = makeTestFile('measurement.txt')
    const onUploadProgress = vi.fn()
    mockPost.mockResolvedValue({upload_id: 'upload-1'})

    const mutation =
      useCreateProject() as unknown as CreateProjectMutationTestShape

    await expect(
      mutation.mutationFn({files: [file], onUploadProgress}),
    ).resolves.toEqual({upload_id: 'upload-1'})

    expect(mockPost).toHaveBeenCalledTimes(1)
    expect(mockPost).toHaveBeenCalledWith('uploads', expect.any(FormData), {
      onUploadProgress,
    })
    const formData = mockPost.mock.calls[0][1] as FormData
    expect(formData.get('file')).toBe(file)
  })

  it('rejects when a directory is dropped', async () => {
    const file = makeTestFile('measurement.txt', 'folder/measurement.txt')

    const mutation =
      useCreateProject() as unknown as CreateProjectMutationTestShape

    await expect(mutation.mutationFn({files: [file]})).rejects.toThrow(
      'Uploading directories is not allowed.',
    )
    expect(mockPost).not.toHaveBeenCalled()
  })

  it('forwards errors to the snackbar helper', () => {
    const error = new Error('boom')
    const mutation =
      useCreateProject() as unknown as CreateProjectMutationTestShape

    mutation.onError?.(error, undefined as never, undefined as never)

    expect(mockShowError).toHaveBeenCalledWith(error)
  })
})

describe('buildActionAssetUploadFormData', () => {
  it('builds multipart form payload with required and optional fields', () => {
    const file = new File(['payload'], 'recording.webm', {type: 'audio/webm'})

    const formData = buildActionAssetUploadFormData({
      file,
      purpose: 'action_signal',
      actionInstanceId: 'workflow-123',
      signalFnName: 'provide_input',
      expectedMediaType: 'audio/webm',
      expectedSha256: 'abc',
    })

    expect(formData.get('file')).toBe(file)
    expect(formData.get('purpose')).toBe('action_signal')
    expect(formData.get('action_instance_id')).toBe('workflow-123')
    expect(formData.get('signal_fn_name')).toBe('provide_input')
    expect(formData.get('expected_media_type')).toBe('audio/webm')
    expect(formData.get('expected_sha256')).toBe('abc')
  })
})

describe('useEditProjectMetadata', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('submits edit payload with wait_for_processing=false and invalidates project queries', async () => {
    type EditMutationTestShape = {
      mutationFn: (props: {
        projectId: string
        edit: Record<string, unknown>
      }) => Promise<unknown>
      onSuccess?: (data: unknown, variables: {projectId: string}) => void
    }
    const editPayload = {metadata: {upload_name: 'Updated Project Name'}}
    mockPost.mockResolvedValue({ok: true})

    const mutation =
      useEditProjectMetadata() as unknown as EditMutationTestShape

    await expect(
      mutation.mutationFn({projectId: 'project-123', edit: editPayload}),
    ).resolves.toEqual({ok: true})
    expect(mockPost).toHaveBeenCalledWith(
      'uploads/project-123/edit?wait_for_processing=false',
      editPayload,
      undefined,
    )

    mutation.onSuccess?.(undefined, {projectId: 'project-123'})
    expect(mockInvalidateQueries).toHaveBeenCalledWith({
      queryKey: ['project', 'project-123'],
    })
  })
})

describe('useDeleteProject async polling', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('polls until API returns 404 to resolve successfully', async () => {
    mockDelete.mockResolvedValue(undefined)
    mockGet
      .mockResolvedValueOnce({data: {process_status: 'PENDING'}})
      .mockRejectedValueOnce({status: 404})

    const mutation = useDeleteProject() as unknown as {
      mutationFn: (props: {projectId: string}) => Promise<void>
    }

    const deletePromise = mutation.mutationFn({projectId: 'project-123'})
    const assertPromise = expect(deletePromise).resolves.toBeUndefined()

    await vi.advanceTimersByTimeAsync(2000)
    await vi.advanceTimersByTimeAsync(2000)

    await assertPromise
    expect(mockDelete).toHaveBeenCalledWith(
      'uploads/project-123?wait_for_processing=false',
    )
    expect(mockGet).toHaveBeenCalledTimes(2)
  })

  it('prunes local pins and recents after a successful delete', () => {
    const mutation = useDeleteProject() as unknown as {
      onSuccess?: (data: unknown, variables: {projectId: string}) => void
    }

    mutation.onSuccess?.(undefined, {projectId: 'project-123'})

    expect(mockPruneLocalItem).toHaveBeenCalledWith('project-123')
    expect(mockInvalidateQueries).toHaveBeenCalledWith({
      queryKey: queryKeys.project.detail('project-123'),
    })
    expect(mockInvalidateQueries).toHaveBeenCalledWith({
      queryKey: queryKeys.projects.all,
    })
  })

  it('throws an error if backend process status is FAILURE', async () => {
    mockDelete.mockResolvedValue(undefined)
    mockGet.mockResolvedValue({
      data: {
        process_status: 'FAILURE',
        last_status_message: 'Database constraints prevented deletion.',
      },
    })

    const mutation = useDeleteProject() as unknown as {
      mutationFn: (props: {projectId: string}) => Promise<void>
    }

    const deletePromise = mutation.mutationFn({projectId: 'project-123'})
    const assertPromise = expect(deletePromise).rejects.toThrow(
      'Database constraints prevented deletion.',
    )

    await vi.advanceTimersByTimeAsync(2000)

    await assertPromise
  })

  it('throws a timeout error after 30 seconds of pending status', async () => {
    mockDelete.mockResolvedValue(undefined)
    mockGet.mockResolvedValue({data: {process_status: 'PENDING'}})

    const mutation = useDeleteProject() as unknown as {
      mutationFn: (props: {projectId: string}) => Promise<void>
    }

    const deletePromise = mutation.mutationFn({projectId: 'project-123'})
    const assertPromise = expect(deletePromise).rejects.toThrow(
      'Deletion timed out.',
    )

    await vi.advanceTimersByTimeAsync(32000)

    await assertPromise
  })
})

describe('useDeleteFile', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('deletes a raw file without processing until requested', async () => {
    mockDelete.mockResolvedValue(undefined)

    const mutation = useDeleteFile('project-123') as unknown as {
      mutationFn: (payload: {
        filePath: string
        triggerProcessing?: boolean
      }) => Promise<unknown>
    }

    await expect(
      mutation.mutationFn({
        filePath: 'raw/file1',
        triggerProcessing: false,
      }),
    ).resolves.toBeUndefined()

    expect(mockDelete).toHaveBeenCalledWith(
      'uploads/project-123/raw/file1?trigger_processing=false',
    )
  })

  it('deletes a raw file with processing enabled by default', async () => {
    mockDelete.mockResolvedValue(undefined)

    const mutation = useDeleteFile('project-123') as unknown as {
      mutationFn: (payload: {
        filePath: string
        triggerProcessing?: boolean
      }) => Promise<unknown>
      onSuccess?: () => void
    }

    await expect(
      mutation.mutationFn({
        filePath: 'raw/file2',
      }),
    ).resolves.toBeUndefined()

    expect(mockDelete).toHaveBeenCalledWith('uploads/project-123/raw/file2')

    mutation.onSuccess?.()
    expect(mockInvalidateQueries).toHaveBeenCalledWith({
      queryKey: ['project', 'project-123'],
    })
  })
})

describe('useCreateNewFolder', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('creates a new folder with normalized path and invalidates project queries', async () => {
    mockPost.mockResolvedValue({ok: true})

    const mutation = useCreateNewFolder('project-123') as unknown as {
      mutationFn: (payload: {
        targetPath: string
        folderName: string
      }) => Promise<unknown>
      onSuccess?: () => void
    }

    await expect(
      mutation.mutationFn({
        targetPath: 'raw/parent/subdir',
        folderName: 'new folder',
      }),
    ).resolves.toEqual({ok: true})

    expect(mockPost).toHaveBeenCalledWith(
      'uploads/project-123/raw-create-dir/parent/subdir/new%20folder',
    )

    mutation.onSuccess?.()
    expect(mockInvalidateQueries).toHaveBeenCalledWith({
      queryKey: ['project', 'project-123'],
    })
  })

  it('forwards triggerProcessing=false as query parameter when creating a folder', async () => {
    mockPost.mockResolvedValue({ok: true})

    const mutation = useCreateNewFolder('project-123') as unknown as {
      mutationFn: (payload: {
        targetPath: string
        folderName: string
        triggerProcessing?: boolean
      }) => Promise<unknown>
    }

    await expect(
      mutation.mutationFn({
        targetPath: 'raw/parent/subdir',
        folderName: 'new folder',
        triggerProcessing: false,
      }),
    ).resolves.toEqual({ok: true})

    expect(mockPost).toHaveBeenCalledWith(
      'uploads/project-123/raw-create-dir/parent/subdir/new%20folder?trigger_processing=false',
    )
  })

  it('forwards folder creation errors to snackbar helper', () => {
    const error = new Error('boom')
    const mutation = useCreateNewFolder('project-123') as unknown as {
      onError?: (error: unknown) => void
    }

    mutation.onError?.(error)

    expect(mockShowError).toHaveBeenCalledWith(error)
  })
})

describe('useRenameFileOrFolder', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renames a file, invalidates project query and shows success snackbar', async () => {
    mockPut.mockResolvedValue({ok: true})
    const afterSuccess = vi.fn()

    const mutation = useRenameFileOrFolder('project-123') as unknown as {
      mutationFn: (payload: {
        path: string
        oldName: string
        newName: string
        afterSuccess: () => void
      }) => Promise<void>
    }

    await expect(
      mutation.mutationFn({
        path: 'parent/old.txt',
        oldName: 'old.txt',
        newName: 'new.txt',
        afterSuccess,
      }),
    ).resolves.toBeUndefined()

    expect(mockPut).toHaveBeenCalledWith(
      '/uploads/project-123/raw/parent',
      undefined,
      undefined,
      {
        copy_or_move: 'move',
        file_name: 'new.txt',
        copy_or_move_source_path: 'parent/old.txt',
        trigger_processing: true,
      },
    )
    expect(mockInvalidateQueries).toHaveBeenCalledWith({
      queryKey: ['project', 'project-123'],
    })
    expect(mockShowSnackbar).toHaveBeenCalledWith('File renamed successfully', {
      variant: 'success',
    })
    expect(afterSuccess).toHaveBeenCalledTimes(1)
  })

  it('forwards triggerProcessing=false when renaming a file', async () => {
    mockPut.mockResolvedValue({ok: true})

    const mutation = useRenameFileOrFolder('project-123') as unknown as {
      mutationFn: (payload: {
        path: string
        oldName: string
        newName: string
        triggerProcessing?: boolean
        afterSuccess: () => void
      }) => Promise<void>
    }

    await expect(
      mutation.mutationFn({
        path: 'parent/old.txt',
        oldName: 'old.txt',
        newName: 'new.txt',
        triggerProcessing: false,
        afterSuccess: vi.fn(),
      }),
    ).resolves.toBeUndefined()

    expect(mockPut).toHaveBeenCalledWith(
      '/uploads/project-123/raw/parent',
      undefined,
      undefined,
      {
        copy_or_move: 'move',
        file_name: 'new.txt',
        copy_or_move_source_path: 'parent/old.txt',
        trigger_processing: false,
      },
    )
  })

  it('forwards rename errors to snackbar helper and does not call success callback', async () => {
    const error = new Error('rename failed')
    mockPut.mockRejectedValue(error)
    const afterSuccess = vi.fn()

    const mutation = useRenameFileOrFolder('project-123') as unknown as {
      mutationFn: (payload: {
        path: string
        oldName: string
        newName: string
        afterSuccess: () => void
      }) => Promise<void>
    }

    await expect(
      mutation.mutationFn({
        path: 'parent/old.txt',
        oldName: 'old.txt',
        newName: 'new.txt',
        afterSuccess,
      }),
    ).resolves.toBeUndefined()

    expect(mockShowError).toHaveBeenCalledWith(error)
    expect(afterSuccess).not.toHaveBeenCalled()
  })
})

describe('useCopyOrMoveFileOrFolder', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  type MutationFn = (payload: {
    mode: 'copy' | 'move'
    path: string
    targetPath: string
    newName?: string
    afterSuccess: () => void
  }) => Promise<void>

  describe('move mode', () => {
    it('moves a file, invalidates project query and shows success snackbar', async () => {
      mockPut.mockResolvedValue({ok: true})
      const afterSuccess = vi.fn()

      const mutation = useCopyOrMoveFileOrFolder('project-123') as unknown as {
        mutationFn: MutationFn
      }

      await expect(
        mutation.mutationFn({
          mode: 'move',
          path: 'folder-a/report.csv',
          targetPath: 'target-folder',
          afterSuccess,
        }),
      ).resolves.toBeUndefined()

      expect(mockPut).toHaveBeenCalledWith(
        '/uploads/project-123/raw/target-folder',
        undefined,
        undefined,
        {
          copy_or_move: 'move',
          copy_or_move_source_path: 'folder-a/report.csv',
          file_name: 'report.csv',
          trigger_processing: true,
        },
      )
      expect(mockInvalidateQueries).toHaveBeenCalledWith({
        queryKey: ['project', 'project-123'],
      })
      expect(mockShowSnackbar).toHaveBeenCalledWith('File moved successfully', {
        variant: 'success',
      })
      expect(afterSuccess).toHaveBeenCalledTimes(1)
    })

    it('normalizes the root target folder "/" to an empty path segment', async () => {
      mockPut.mockResolvedValue({ok: true})

      const mutation = useCopyOrMoveFileOrFolder('project-123') as unknown as {
        mutationFn: MutationFn
      }

      await mutation.mutationFn({
        mode: 'move',
        path: 'folder-a/report.csv',
        targetPath: '/',
        afterSuccess: vi.fn(),
      })

      expect(mockPut).toHaveBeenCalledWith(
        '/uploads/project-123/raw/',
        undefined,
        undefined,
        {
          copy_or_move: 'move',
          copy_or_move_source_path: 'folder-a/report.csv',
          file_name: 'report.csv',
          trigger_processing: true,
        },
      )
    })

    it('forwards move errors to snackbar helper and does not call success callback', async () => {
      const error = new Error('move failed')
      mockPut.mockRejectedValue(error)
      const afterSuccess = vi.fn()

      const mutation = useCopyOrMoveFileOrFolder('project-123') as unknown as {
        mutationFn: MutationFn
      }

      await expect(
        mutation.mutationFn({
          mode: 'move',
          path: 'folder-a/report.csv',
          targetPath: 'target-folder',
          afterSuccess,
        }),
      ).resolves.toBeUndefined()

      expect(mockShowError).toHaveBeenCalledWith(error)
      expect(afterSuccess).not.toHaveBeenCalled()
    })

    it('preserves path separators when the target folder is nested', async () => {
      mockPut.mockResolvedValue({ok: true})

      const mutation = useCopyOrMoveFileOrFolder('project-123') as unknown as {
        mutationFn: MutationFn
      }

      await mutation.mutationFn({
        mode: 'move',
        path: 'report.csv',
        targetPath: 'folder-a/folder-b',
        afterSuccess: vi.fn(),
      })

      expect(mockPut).toHaveBeenCalledWith(
        '/uploads/project-123/raw/folder-a/folder-b',
        undefined,
        undefined,
        {
          copy_or_move: 'move',
          copy_or_move_source_path: 'report.csv',
          file_name: 'report.csv',
          trigger_processing: true,
        },
      )
    })

    it('moves a folder the same way as a file, using the folder path as the source', async () => {
      mockPut.mockResolvedValue({ok: true})
      const afterSuccess = vi.fn()

      const mutation = useCopyOrMoveFileOrFolder('project-123') as unknown as {
        mutationFn: MutationFn
      }

      await mutation.mutationFn({
        mode: 'move',
        path: 'folder-a/my-folder',
        targetPath: 'folder-b',
        afterSuccess,
      })

      expect(mockPut).toHaveBeenCalledWith(
        '/uploads/project-123/raw/folder-b',
        undefined,
        undefined,
        {
          copy_or_move: 'move',
          copy_or_move_source_path: 'folder-a/my-folder',
          file_name: 'my-folder',
          trigger_processing: true,
        },
      )
      expect(afterSuccess).toHaveBeenCalledTimes(1)
    })
  })

  describe('copy mode', () => {
    it('copies a file, invalidates project query and shows success snackbar', async () => {
      mockPut.mockResolvedValue({ok: true})
      const afterSuccess = vi.fn()

      const mutation = useCopyOrMoveFileOrFolder('project-123') as unknown as {
        mutationFn: MutationFn
      }

      await expect(
        mutation.mutationFn({
          mode: 'copy',
          path: 'folder-a/report.csv',
          targetPath: 'target-folder',
          newName: 'report-copy.csv',
          afterSuccess,
        }),
      ).resolves.toBeUndefined()

      expect(mockPut).toHaveBeenCalledWith(
        '/uploads/project-123/raw/target-folder',
        undefined,
        undefined,
        {
          copy_or_move: 'copy',
          copy_or_move_source_path: 'folder-a/report.csv',
          file_name: 'report-copy.csv',
          trigger_processing: true,
        },
      )
      expect(mockInvalidateQueries).toHaveBeenCalledWith({
        queryKey: ['project', 'project-123'],
      })
      expect(mockShowSnackbar).toHaveBeenCalledWith(
        'File copied successfully',
        {
          variant: 'success',
        },
      )
      expect(afterSuccess).toHaveBeenCalledTimes(1)
    })

    it('normalizes the root target folder "/" to an empty path segment', async () => {
      mockPut.mockResolvedValue({ok: true})

      const mutation = useCopyOrMoveFileOrFolder('project-123') as unknown as {
        mutationFn: MutationFn
      }

      await mutation.mutationFn({
        mode: 'copy',
        path: 'folder-a/report.csv',
        targetPath: '/',
        newName: 'report-copy.csv',
        afterSuccess: vi.fn(),
      })

      expect(mockPut).toHaveBeenCalledWith(
        '/uploads/project-123/raw/',
        undefined,
        undefined,
        {
          copy_or_move: 'copy',
          copy_or_move_source_path: 'folder-a/report.csv',
          file_name: 'report-copy.csv',
          trigger_processing: true,
        },
      )
    })

    it('forwards copy errors to snackbar helper and does not call success callback', async () => {
      const error = new Error('copy failed')
      mockPut.mockRejectedValue(error)
      const afterSuccess = vi.fn()

      const mutation = useCopyOrMoveFileOrFolder('project-123') as unknown as {
        mutationFn: MutationFn
      }

      await expect(
        mutation.mutationFn({
          mode: 'copy',
          path: 'folder-a/report.csv',
          targetPath: 'target-folder',
          newName: 'report-copy.csv',
          afterSuccess,
        }),
      ).resolves.toBeUndefined()

      expect(mockShowError).toHaveBeenCalledWith(error)
      expect(afterSuccess).not.toHaveBeenCalled()
    })

    it('copies a folder the same way as a file, using the folder path as the source', async () => {
      mockPut.mockResolvedValue({ok: true})
      const afterSuccess = vi.fn()

      const mutation = useCopyOrMoveFileOrFolder('project-123') as unknown as {
        mutationFn: MutationFn
      }

      await mutation.mutationFn({
        mode: 'copy',
        path: 'folder-a/my-folder',
        targetPath: 'target-folder',
        newName: 'my-folder-copy',
        afterSuccess,
      })

      expect(mockPut).toHaveBeenCalledWith(
        '/uploads/project-123/raw/target-folder',
        undefined,
        undefined,
        {
          copy_or_move: 'copy',
          copy_or_move_source_path: 'folder-a/my-folder',
          file_name: 'my-folder-copy',
          trigger_processing: true,
        },
      )
      expect(afterSuccess).toHaveBeenCalledTimes(1)
    })
  })
})

describe('project schema invalidation mutations', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('invalidates schema runtime state when project processing starts', async () => {
    mockPost.mockResolvedValue({ok: true})

    const mutation = useProjectProcess('upload-1') as unknown as {
      mutationFn: () => Promise<unknown>
      onSuccess?: () => void
    }

    await expect(mutation.mutationFn()).resolves.toEqual({ok: true})
    expect(mockPost).toHaveBeenCalledWith('/uploads/upload-1/action/process')

    mutation.onSuccess?.()
    expect(mockInvalidateSchemaRuntimeForUpload).toHaveBeenCalledWith(
      'upload-1',
    )
    expect(mockInvalidateQueries).toHaveBeenCalledWith({
      queryKey: ['project', 'upload-1'],
    })
  })

  it('invalidates schema runtime state after file upload', async () => {
    const file = makeTestFile('schema.archive.yaml')
    mockPut.mockResolvedValue({upload_id: 'upload-1'})

    const mutation = useFileUpload('upload-1') as unknown as {
      mutationFn: (payload: {
        targetPath: string
        files: File[]
        overwriteIfExists?: boolean
      }) => Promise<unknown>
      onSuccess?: () => void
    }

    await expect(
      mutation.mutationFn({
        targetPath: '',
        files: [file],
        overwriteIfExists: true,
      }),
    ).resolves.toEqual({upload_id: 'upload-1'})
    expect(mockPut).toHaveBeenCalledWith(
      'uploads/upload-1/raw/',
      expect.any(FormData),
      {onUploadProgress: undefined},
      {overwrite_if_exists: true},
    )

    mutation.onSuccess?.()
    expect(mockInvalidateSchemaRuntimeForUpload).toHaveBeenCalledWith(
      'upload-1',
    )
    expect(mockInvalidateQueries).toHaveBeenCalledWith({
      queryKey: ['project', 'upload-1'],
    })
  })
})

describe('useOwnership', () => {
  type OwnershipMutationTestShape = {
    mutationFn: (request: unknown) => Promise<unknown>
    onSuccess?: (
      data: unknown,
      variables: unknown,
      context: unknown,
    ) => Promise<void>
  }
  const resourceCases = [
    {
      resourceType: 'upload' as const,
      resourceId: 'project-1',
      resourceKey: queryKeys.project.detail('project-1'),
      collectionKey: queryKeys.projects.all,
    },
    {
      resourceType: 'group' as const,
      resourceId: 'group-1',
      resourceKey: queryKeys.group('group-1'),
      collectionKey: queryKeys.groups.all,
    },
  ]

  const actionCases = [
    {
      name: 'transfer',
      action: 'transfer',
      request: {
        action: 'transfer',
        payload: {
          target_user: 'new-owner',
          target_user_type: 'username',
        },
      },
    },
    {
      name: 'accept',
      action: 'accept',
      request: {
        action: 'accept',
        transfer_id: 'transfer-1',
      },
    },
    {
      name: 'refuse',
      action: 'refuse',
      request: {
        action: 'refuse',
        transfer_id: 'transfer-1',
      },
    },
    {
      name: 'cancel',
      action: 'cancel',
      request: {
        action: 'cancel',
        transfer_id: 'transfer-1',
      },
    },
  ] as const

  describe.each(resourceCases)('$resourceType ownership', (resource) => {
    it.each(actionCases)('$name sends the expected request', async (action) => {
      const response = {ok: true}
      mockPost.mockResolvedValue(response)

      const mutation = useOwnership(
        resource.resourceType,
        resource.resourceId,
      ) as unknown as OwnershipMutationTestShape

      const endpoint =
        action.name === 'transfer'
          ? '/ownership-transfers'
          : `/ownership-transfers/transfer-1/${
              action.name === 'cancel' ? 'cancel' : 'respond'
            }?resource_type=${resource.resourceType}`
      const payload =
        action.name === 'transfer'
          ? {
              resource_type: resource.resourceType,
              resource_id: resource.resourceId,
              target_user: 'new-owner',
              target_user_type: 'username',
            }
          : action.name === 'cancel'
            ? undefined
            : {action: action.name}

      await expect(mutation.mutationFn(action.request)).resolves.toEqual(
        response,
      )

      if (payload === undefined) {
        expect(mockPost).toHaveBeenCalledWith(endpoint)
      } else {
        expect(mockPost).toHaveBeenCalledWith(endpoint, payload)
      }
    })

    it.each(actionCases)(
      '$name invalidates the expected queries',
      async (action) => {
        const mutation = useOwnership(
          resource.resourceType,
          resource.resourceId,
        ) as unknown as OwnershipMutationTestShape

        await mutation.onSuccess?.(
          undefined as never,
          action.request,
          undefined as never,
        )

        const expectedInvalidationCount = 4
        expect(mockInvalidateQueries).toHaveBeenCalledTimes(
          expectedInvalidationCount,
        )
        expect(mockInvalidateQueries).toHaveBeenCalledWith({
          queryKey: resource.resourceKey,
        })
        expect(mockInvalidateQueries).toHaveBeenCalledWith({
          queryKey: resource.collectionKey,
        })
        expect(mockInvalidateQueries).toHaveBeenCalledWith({
          queryKey: queryKeys.ownership.transferStateByResource(
            resource.resourceType,
            resource.resourceId,
          ),
        })

        expect(mockInvalidateQueries).toHaveBeenCalledWith({
          queryKey: queryKeys.ownership.transferStateByResourceDirection(
            resource.resourceType,
            resource.resourceId,
            'incoming',
          ),
        })
      },
    )
  })
})

describe('useFileUpload', () => {
  type FileUploadMutationTestShape = {
    retry: (failureCount: number, error: unknown) => boolean
    mutationFn: (payload: {
      targetPath: string
      files: File[]
      onUploadProgress?: (event: {loaded: number; total?: number}) => void
      overwriteIfExists?: boolean
      projectId?: string
      skipInvalidation?: boolean
      triggerProcessing?: boolean
      autoDecompress?: boolean
    }) => Promise<unknown>
    onSuccess?: (
      data: unknown,
      variables: {projectId?: string; skipInvalidation?: boolean},
    ) => void
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('retry', () => {
    it('retries up to 10 times on a 400 "blocked by another process" error', () => {
      const mutation = useFileUpload(
        'upload-1',
      ) as unknown as FileUploadMutationTestShape
      const error = new ApiError(
        'The upload is currently blocked by another process.',
        400,
      )

      expect(mutation.retry(0, error)).toBe(true)
      expect(mutation.retry(9, error)).toBe(true)
      expect(mutation.retry(10, error)).toBe(false)
    })

    it('does not retry on other 400 errors', () => {
      const mutation = useFileUpload(
        'upload-1',
      ) as unknown as FileUploadMutationTestShape
      const error = new ApiError('Bad request', 400)

      expect(mutation.retry(0, error)).toBe(false)
    })
  })

  describe('mutationFn', () => {
    it.each([
      {label: 'Chrome ./ prefix', relativePath: './dirA/a.txt'},
      {label: 'Firefox / prefix', relativePath: '/dirA/a.txt'},
    ])(
      'rejects a directory file via relativePath ($label)',
      async ({relativePath}) => {
        const file = makeTestFile('a.txt', relativePath)

        const mutation = useFileUpload(
          'upload-1',
        ) as unknown as FileUploadMutationTestShape

        expect(() =>
          mutation.mutationFn({targetPath: '', files: [file]}),
        ).toThrow('Uploading directories is not allowed.')
        expect(mockPut).not.toHaveBeenCalled()
      },
    )

    it.each([
      {label: 'Chrome ./ prefix', relativePath: './a.txt'},
      {label: 'Firefox / prefix', relativePath: '/a.txt'},
    ])(
      'accepts a root-level file via relativePath ($label)',
      async ({relativePath}) => {
        const file = makeTestFile('a.txt', relativePath)
        mockPut.mockResolvedValue({})

        const mutation = useFileUpload(
          'upload-1',
        ) as unknown as FileUploadMutationTestShape

        await expect(
          mutation.mutationFn({targetPath: '', files: [file]}),
        ).resolves.toBeDefined()
        expect(mockPut).toHaveBeenCalledOnce()
      },
    )

    it('accepts a normal picker file without relative path metadata', async () => {
      const file = new File(['content'], 'a.txt')
      mockPut.mockResolvedValue({})

      const mutation = useFileUpload(
        'upload-1',
      ) as unknown as FileUploadMutationTestShape

      await expect(
        mutation.mutationFn({targetPath: '', files: [file]}),
      ).resolves.toEqual({})

      expect(mockPut).toHaveBeenCalledWith(
        'uploads/upload-1/raw/',
        expect.any(FormData),
        {onUploadProgress: undefined},
        {
          auto_decompress: undefined,
          overwrite_if_exists: undefined,
          trigger_processing: undefined,
        },
      )
    })

    it('appends all files to FormData', async () => {
      const fileA = makeTestFile('a.txt')
      const fileB = makeTestFile('b.txt')
      mockPut.mockResolvedValue({})

      const mutation = useFileUpload(
        'upload-1',
      ) as unknown as FileUploadMutationTestShape

      await mutation.mutationFn({targetPath: 'subdir', files: [fileA, fileB]})

      const formData = mockPut.mock.calls[0][1] as FormData
      expect(formData.getAll('file')).toEqual([fileA, fileB])
    })

    it('passes onUploadProgress, triggerProcessing, autoDecompress to PUT', async () => {
      const file = makeTestFile('a.txt')
      mockPut.mockResolvedValue({})
      const onUploadProgress = vi.fn()

      const mutation = useFileUpload(
        'upload-1',
      ) as unknown as FileUploadMutationTestShape

      await mutation.mutationFn({
        targetPath: 'subdir',
        files: [file],
        triggerProcessing: true,
        autoDecompress: false,
        onUploadProgress,
      })

      expect(mockPut).toHaveBeenCalledWith(
        'uploads/upload-1/raw/subdir',
        expect.any(FormData),
        {onUploadProgress},
        {
          overwrite_if_exists: undefined,
          trigger_processing: true,
          auto_decompress: false,
        },
      )
    })

    it('overrides the project id in the URL when params.projectId is given', async () => {
      const file = makeTestFile('a.txt')
      mockPut.mockResolvedValue({})

      const mutation = useFileUpload(
        'default-project',
      ) as unknown as FileUploadMutationTestShape

      await mutation.mutationFn({
        targetPath: '',
        files: [file],
        projectId: 'override-project',
      })

      expect(mockPut).toHaveBeenCalledWith(
        'uploads/override-project/raw/',
        expect.any(FormData),
        expect.any(Object),
        expect.any(Object),
      )
    })
  })

  describe('onSuccess', () => {
    it('skips cache invalidation when skipInvalidation is true', () => {
      const mutation = useFileUpload(
        'upload-1',
      ) as unknown as FileUploadMutationTestShape

      mutation.onSuccess?.(undefined, {skipInvalidation: true})

      expect(mockInvalidateQueries).not.toHaveBeenCalled()
      expect(mockInvalidateSchemaRuntimeForUpload).not.toHaveBeenCalled()
    })

    it('uses the param projectId for invalidation when provided', () => {
      const mutation = useFileUpload(
        'default-project',
      ) as unknown as FileUploadMutationTestShape

      mutation.onSuccess?.(undefined, {projectId: 'override-project'})

      expect(mockInvalidateSchemaRuntimeForUpload).toHaveBeenCalledWith(
        'override-project',
      )
      expect(mockInvalidateQueries).toHaveBeenCalledWith({
        queryKey: ['project', 'override-project'],
      })
    })
  })
})
