import {act, renderHook} from '@testing-library/react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {useOwnershipActionController} from './useOwnershipActionController'

const {showError, showSnackbar} = vi.hoisted(() => ({
  showError: vi.fn(),
  showSnackbar: vi.fn(),
}))

vi.mock('../snackbar/useSnackbar', () => ({
  useSnackbar: () => ({showError, showSnackbar}),
}))

describe('components/ownership/useOwnershipActionController', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('shows error and does not mutate when transfer id is missing', () => {
    const mutate = vi.fn()

    const {result} = renderHook(() =>
      useOwnershipActionController({
        mutate,
        isPending: false,
      }),
    )

    act(() => {
      result.current.handleSubmit('accept')
    })

    expect(mutate).not.toHaveBeenCalled()
    expect(result.current.submitError).toBe(
      'No pending ownership transfer request found.',
    )
    expect(showError).toHaveBeenCalledWith(
      'No pending ownership transfer request found.',
    )
  })

  it('submits accept action and handles success', () => {
    let request: unknown
    let options:
      | {onSuccess?: () => void; onError?: (error: unknown) => void}
      | undefined
    const mutate = vi.fn((req, opts) => {
      request = req
      options = opts
    })

    const {result} = renderHook(() =>
      useOwnershipActionController({
        transferId: 'tr-1',
        mutate,
        isPending: false,
      }),
    )

    act(() => {
      result.current.handleOpen()
      result.current.handleSubmit('accept')
    })

    expect(result.current.activeAction).toBe('accept')
    expect(request).toEqual({action: 'accept', transfer_id: 'tr-1'})

    act(() => {
      options?.onSuccess?.()
    })

    expect(result.current.open).toBe(false)
    expect(result.current.activeAction).toBeNull()
    expect(showSnackbar).toHaveBeenCalledWith(
      'Ownership transfer accepted. You are now the owner.',
      {variant: 'success'},
    )
    expect(showError).not.toHaveBeenCalled()
  })

  it('sets fallback message when refuse action fails with non-Error', () => {
    let options:
      | {onSuccess?: () => void; onError?: (error: unknown) => void}
      | undefined
    const mutate = vi.fn((_req, opts) => {
      options = opts
    })

    const {result} = renderHook(() =>
      useOwnershipActionController({
        transferId: 'tr-2',
        mutate,
        isPending: false,
      }),
    )

    act(() => {
      result.current.handleSubmit('refuse')
    })

    act(() => {
      options?.onError?.({})
    })

    expect(result.current.activeAction).toBeNull()
    expect(result.current.submitError).toBe(
      'Failed to refuse ownership transfer request.',
    )
    expect(showError).toHaveBeenCalledWith({})
  })
})
