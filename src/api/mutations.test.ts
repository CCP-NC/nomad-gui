import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  buildActionAssetUploadFormData,
  useArchiveEdit,
  useCreatePersonalAccessToken,
  useFileUpload,
  useProjectProcess,
  useRevokePersonalAccessToken,
  useRotatePersonalAccessToken,
} from './mutations'

const mockPut = vi.fn()
const mockPost = vi.fn()
const mockDelete = vi.fn()
const mockInvalidateQueries = vi.fn()
const { mockInvalidateSchemaRuntimeForUpload } = vi.hoisted(() => ({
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
    mockPost.mockResolvedValue({ ok: true })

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
        { path: 'data/pub_chem_id', new_value: 2519 },
      ] as never),
    ).resolves.toEqual({ ok: true })

    expect(mockPost).toHaveBeenCalledWith('entries/entry-1/edit', {
      changes: [{ path: 'data/pub_chem_id', new_value: 2519 }],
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
    const response = { raw_token: 'nomad_pat_abc' }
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
    const response = { raw_token: 'nomad_pat_rotated' }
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
    mockPost.mockResolvedValue({ ok: true })

    const mutation = useProjectProcess('upload-1') as unknown as {
      mutationFn: () => Promise<unknown>
      onSuccess?: () => void
    }

    await expect(mutation.mutationFn()).resolves.toEqual({ ok: true })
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
    Object.defineProperty(file, 'webkitRelativePath', { value: '' })
    mockPut.mockResolvedValue({ upload_id: 'upload-1' })

    const mutation = useFileUpload('upload-1', 'raw/') as unknown as {
      mutationFn: (payload: {
        files: File[]
        overwriteIfExists?: boolean
      }) => Promise<unknown>
      onSuccess?: () => void
    }

    await expect(
      mutation.mutationFn({ files: [file], overwriteIfExists: true }),
    ).resolves.toEqual({ upload_id: 'upload-1' })
    expect(mockPut).toHaveBeenCalledWith(
      'uploads/upload-1/raw/',
      expect.any(FormData),
      { onUploadProgress: undefined },
      { overwrite_if_exists: true },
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

describe('buildActionAssetUploadFormData', () => {
  it('builds multipart form payload with required and optional fields', () => {
    const file = new File(['payload'], 'recording.webm', { type: 'audio/webm' })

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
