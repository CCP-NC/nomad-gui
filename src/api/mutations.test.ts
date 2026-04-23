import {beforeEach, describe, expect, it, vi} from 'vitest'

import {
  useCreatePersonalAccessToken,
  useRevokePersonalAccessToken,
  useRotatePersonalAccessToken,
} from './mutations'

const mockPost = vi.fn()
const mockDelete = vi.fn()
const mockInvalidateQueries = vi.fn()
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
    post: mockPost,
    delete: mockDelete,
  }),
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
