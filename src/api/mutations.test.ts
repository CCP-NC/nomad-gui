import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import {
  buildActionAssetUploadFormData,
  useArchiveEdit,
  useCreatePersonalAccessToken,
  useCreateProject,
  useDeleteFile,
  useDeleteProject,
  useEditProjectMetadata,
  useFileUpload,
  useProjectOwnership,
  useProjectProcess,
  useProjectStopProcessing,
  useRenameFile,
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
      queryKey: ['entry-schemas', 'uploaded', 'upload-1', ''],
    })
  })

  it('invalidates schema runtime state after file upload', async () => {
    const file = new File(['schema'], 'schema.archive.yaml')
    Object.defineProperty(file, 'webkitRelativePath', {value: ''})
    mockPut.mockResolvedValue({upload_id: 'upload-1'})

    const mutation = useFileUpload('upload-1', 'raw/') as unknown as {
      mutationFn: (payload: {
        files: File[]
        overwriteIfExists?: boolean
      }) => Promise<unknown>
      onSuccess?: () => void
    }

    await expect(
      mutation.mutationFn({files: [file], overwriteIfExists: true}),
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
      queryKey: ['entry-schemas', 'uploaded', 'upload-1', ''],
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
      queryKey: ['entry-schemas', 'uploaded', 'upload-1', ''],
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
      queryKey: ['entry-schemas', 'uploaded', 'upload-1', ''],
    })
  })

  it('invalidates schema runtime state after renaming a file', async () => {
    const afterSuccess = vi.fn()
    mockPut.mockResolvedValue({ok: true})

    const mutation = useRenameFile('upload-1') as unknown as {
      mutationFn: (payload: {
        filePath: string
        fileName: string
        newFileName: string
        afterSuccess: () => void
      }) => Promise<void>
    }

    await mutation.mutationFn({
      filePath: 'raw/schema.archive.yaml',
      fileName: 'schema.archive.yaml',
      newFileName: 'renamed.archive.yaml',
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
      },
    )
    expect(mockInvalidateSchemaRuntimeForUpload).toHaveBeenCalledWith(
      'upload-1',
    )
    expect(mockInvalidateQueries).toHaveBeenCalledWith({
      queryKey: ['project', 'upload-1'],
    })
    expect(mockInvalidateQueries).toHaveBeenCalledWith({
      queryKey: ['entry-schemas', 'uploaded', 'upload-1', ''],
    })
    expect(afterSuccess).toHaveBeenCalled()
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
    const file = new File(['data'], 'measurement.txt')
    Object.defineProperty(file, 'webkitRelativePath', {value: ''})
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
    const file = new File(['data'], 'measurement.txt')
    Object.defineProperty(file, 'webkitRelativePath', {
      value: 'folder/measurement.txt',
    })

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
    const file = new File(['schema'], 'schema.archive.yaml')
    Object.defineProperty(file, 'webkitRelativePath', {value: ''})
    mockPut.mockResolvedValue({upload_id: 'upload-1'})

    const mutation = useFileUpload('upload-1', 'raw/') as unknown as {
      mutationFn: (payload: {
        files: File[]
        overwriteIfExists?: boolean
      }) => Promise<unknown>
      onSuccess?: () => void
    }

    await expect(
      mutation.mutationFn({files: [file], overwriteIfExists: true}),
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

describe('useProjectOwnership', () => {
  type OwnershipMutationTestShape = {
    mutationFn: (request: unknown) => Promise<unknown>
    onSuccess?: (
      data: unknown,
      variables: unknown,
      context: unknown,
    ) => Promise<void>
  }
  const projectId = 'project-1'
  it.each([
    {
      name: 'transfer posts to ownership transfer endpoint with upload resource payload',
      request: {
        action: 'transfer',
        payload: {
          target_user: 'new-owner',
          target_user_type: 'username',
        },
      },
      endpoint: '/ownership-transfers',
      payload: {
        resource_type: 'upload',
        resource_id: projectId,
        target_user: 'new-owner',
        target_user_type: 'username',
      },
    },
    {
      name: 'accept posts response action to respond endpoint',
      request: {
        action: 'accept',
        transfer_id: 'transfer-1',
      },
      endpoint: '/ownership-transfers/transfer-1/respond',
      payload: {action: 'accept'},
    },
    {
      name: 'refuse posts response action to respond endpoint',
      request: {
        action: 'refuse',
        transfer_id: 'transfer-1',
      },
      endpoint: '/ownership-transfers/transfer-1/respond',
      payload: {action: 'refuse'},
    },
    {
      name: 'cancel posts to cancel endpoint without payload',
      request: {
        action: 'cancel',
        transfer_id: 'transfer-1',
      },
      endpoint: '/ownership-transfers/transfer-1/cancel',
    },
  ])('$name', async ({request, endpoint, payload}) => {
    const response = {ok: true}
    mockPost.mockResolvedValue(response)

    const mutation = useProjectOwnership(
      projectId,
    ) as unknown as OwnershipMutationTestShape

    await expect(mutation.mutationFn(request as never)).resolves.toEqual(
      response,
    )

    if (payload === undefined) {
      expect(mockPost).toHaveBeenCalledWith(endpoint)
    } else {
      expect(mockPost).toHaveBeenCalledWith(endpoint, payload)
    }
  })

  it.each([
    {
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
      action: 'accept',
      request: {
        action: 'accept',
        transfer_id: 'transfer-1',
      },
    },
    {
      action: 'refuse',
      request: {
        action: 'refuse',
        transfer_id: 'transfer-1',
      },
    },
    {
      action: 'cancel',
      request: {
        action: 'cancel',
        transfer_id: 'transfer-1',
      },
    },
  ])(
    'onSuccess invalidates ownership and project queries for $action action',
    async ({request}) => {
      const mutation = useProjectOwnership(
        projectId,
      ) as unknown as OwnershipMutationTestShape

      await mutation.onSuccess?.(
        undefined as never,
        request as never,
        undefined as never,
      )

      expect(mockInvalidateQueries).toHaveBeenCalledTimes(5)
      expect(mockInvalidateQueries).toHaveBeenCalledWith({
        queryKey: queryKeys.ownership.transfers.all,
      })
      expect(mockInvalidateQueries).toHaveBeenCalledWith({
        queryKey: queryKeys.ownership.requests,
      })
      expect(mockInvalidateQueries).toHaveBeenCalledWith({
        queryKey: ['project', projectId],
      })
      expect(mockInvalidateQueries).toHaveBeenCalledWith({
        queryKey: ['projects'],
      })
      expect(mockInvalidateQueries).toHaveBeenCalledWith({
        queryKey: queryKeys.ownership.transferState(projectId),
      })
    },
  )
})
