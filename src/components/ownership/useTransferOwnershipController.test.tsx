import {act, renderHook} from '@testing-library/react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {useTransferOwnershipController} from './useTransferOwnershipController'

describe('components/ownership/useTransferOwnershipController', () => {
  const showSnackbar = vi.fn()
  const showError = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('submits transfer request and handles success', () => {
    let request: unknown
    let options: {onSuccess?: () => void; onError?: (error: unknown) => void} | undefined
    const mutate = vi.fn((req, opts) => {
      request = req
      options = opts
    })

    const {result} = renderHook(() =>
      useTransferOwnershipController({
        mutate,
        isPending: false,
        hasPendingTransfer: false,
        canManageTransfer: true,
        showSnackbar,
        showError,
      }),
    )

    act(() => {
      result.current.handleOpen()
      result.current.handleUserSelected({user_id: '  target-user  '} as never)
    })

    act(() => {
      result.current.handleSubmit()
    })

    expect(result.current.activeAction).toBe('transfer')
    expect(request).toEqual({
      action: 'transfer',
      payload: {
        target_user: 'target-user',
        target_user_type: 'user_id',
      },
    })

    act(() => {
      options?.onSuccess?.()
    })

    expect(result.current.open).toBe(false)
    expect(result.current.targetUser).toBeNull()
    expect(result.current.activeAction).toBeNull()
    expect(showSnackbar).toHaveBeenCalledWith(
      'Ownership transfer request has been sent.',
      {variant: 'success'},
    )
    expect(showError).not.toHaveBeenCalled()
  })

  it('sets error when submit fails', () => {
    let options: {onSuccess?: () => void; onError?: (error: unknown) => void} | undefined
    const mutate = vi.fn((_req, opts) => {
      options = opts
    })

    const {result} = renderHook(() =>
      useTransferOwnershipController({
        mutate,
        isPending: false,
        hasPendingTransfer: false,
        showSnackbar,
        showError,
      }),
    )

    act(() => {
      result.current.handleUserSelected({user_id: 'u-1'} as never)
      result.current.handleSubmit()
    })

    const error = new Error('Submit failed from server')
    act(() => {
      options?.onError?.(error)
    })

    expect(result.current.activeAction).toBeNull()
    expect(result.current.submitError).toBe('Submit failed from server')
    expect(showError).toHaveBeenCalledWith(error)
  })

  it('shows error and does not mutate when cancel is requested without transfer id', () => {
    const mutate = vi.fn()

    const {result} = renderHook(() =>
      useTransferOwnershipController({
        mutate,
        isPending: false,
        hasPendingTransfer: true,
        showSnackbar,
        showError,
      }),
    )

    act(() => {
      result.current.handleCancelPendingRequest()
    })

    expect(mutate).not.toHaveBeenCalled()
    expect(result.current.submitError).toBe(
      'No pending ownership transfer request found.',
    )
    expect(showSnackbar).toHaveBeenCalledWith(
      'No pending ownership transfer request found.',
      {variant: 'error'},
    )
  })

  it('cancels pending request and handles success', () => {
    let request: unknown
    let options: {onSuccess?: () => void; onError?: (error: unknown) => void} | undefined
    const mutate = vi.fn((req, opts) => {
      request = req
      options = opts
    })

    const {result} = renderHook(() =>
      useTransferOwnershipController({
        mutate,
        isPending: false,
        hasPendingTransfer: true,
        transferId: 'tr-1',
        showSnackbar,
        showError,
      }),
    )

    act(() => {
      result.current.handleOpen()
      result.current.handleUserSelected({user_id: 'u-1'} as never)
      result.current.handleCancelPendingRequest()
    })

    expect(result.current.activeAction).toBe('cancel')
    expect(request).toEqual({action: 'cancel', transfer_id: 'tr-1'})

    act(() => {
      options?.onSuccess?.()
    })

    expect(result.current.open).toBe(false)
    expect(result.current.targetUser).toBeNull()
    expect(result.current.activeAction).toBeNull()
    expect(showSnackbar).toHaveBeenCalledWith(
      'Pending ownership transfer request canceled.',
      {variant: 'success'},
    )
  })
})
