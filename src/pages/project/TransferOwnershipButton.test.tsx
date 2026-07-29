import {useQuery} from '@tanstack/react-query'
import {screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {useOwnership} from '../../api/mutations'
import {
  getProjectOwnershipTransferStateOptions,
  getUserOptions,
} from '../../api/queries'
import {queryKeys} from '../../api/queryKeys'
import useApi from '../../api/useApi'
import {useSnackbar} from '../../components/snackbar/useSnackbar'
import {render} from '../../utils/test.helper'
import TransferOwnershipButton from './TransferOwnershipButton'

vi.mock('@tanstack/react-query', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-query')>()

  return {
    ...actual,
    useQuery: vi.fn(),
  }
})

vi.mock('../../api/mutations', () => ({
  useOwnership: vi.fn(),
}))

vi.mock('../../api/queries', () => ({
  getUserOptions: vi.fn(),
  getProjectOwnershipTransferStateOptions: vi.fn(),
}))

vi.mock('../../api/useApi', () => ({
  default: vi.fn(),
}))

vi.mock('../../components/snackbar/useSnackbar', () => ({
  useSnackbar: vi.fn(),
}))

vi.mock('../../components/ownership/TransferOwnershipButton', () => ({
  default: ({
    onOpen,
    isTransferStateLoading,
    open,
    hasPendingTransfer,
    canSubmit,
    onSubmit,
    onCancelPendingRequest,
    onUserSelected,
  }: {
    onOpen: () => void
    isTransferStateLoading: boolean
    open: boolean
    hasPendingTransfer: boolean
    canSubmit: boolean
    onSubmit: () => void
    onCancelPendingRequest: () => void
    onUserSelected: (user: {user_id: string}) => void
  }) => (
    <div>
      <button onClick={onOpen} disabled={isTransferStateLoading}>
        {isTransferStateLoading
          ? 'Loading...'
          : hasPendingTransfer
            ? 'Cancel Ownership Transfer'
            : 'Transfer Ownership'}
      </button>
      <div>{open ? 'dialog-open' : 'dialog-closed'}</div>
      <div>{hasPendingTransfer ? 'pending' : 'not-pending'}</div>
      <div>{canSubmit ? 'can-submit' : 'cannot-submit'}</div>
      <button onClick={() => onUserSelected({user_id: '  user-123  '})}>
        Select User
      </button>
      <button onClick={onSubmit}>Submit Transfer</button>
      <button onClick={onCancelPendingRequest}>Cancel Pending</button>
    </div>
  ),
}))

const mockMutate = vi.fn()
const mockShowSnackbar = vi.fn()
const mockShowError = vi.fn()

const project = {
  upload_id: 'upload-1',
  upload_name: 'Project A',
}

describe('TransferOwnershipButton', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    vi.mocked(useApi).mockReturnValue({} as ReturnType<typeof useApi>)
    vi.mocked(getProjectOwnershipTransferStateOptions).mockReturnValue({
      queryKey: queryKeys.ownership.transferStateByResource('upload', 'upload-1'),
      staleTime: 0,
      queryFn: async () => ({pending: false}),
    })
    vi.mocked(useOwnership).mockReturnValue({
      mutate: mockMutate,
      isPending: false,
    } as unknown as ReturnType<typeof useOwnership>)
    vi.mocked(getUserOptions).mockReturnValue({
      queryKey: queryKeys.user('user-123') as ReturnType<
        typeof getUserOptions
      >['queryKey'],
      staleTime: 0,
      queryFn: async () => ({
        source: {users: {'user-123': {user_id: 'user-123'}}},
      }),
      select: (data) => data?.users?.['user-123'] as {user_id: string},
    })
    vi.mocked(useSnackbar).mockReturnValue({
      showSnackbar: mockShowSnackbar,
      showError: mockShowError,
    } as unknown as ReturnType<typeof useSnackbar>)
  })

  it('shows loading label while transfer state is loading', () => {
    vi.mocked(useQuery).mockReturnValue({
      data: undefined,
      isLoading: true,
    } as ReturnType<typeof useQuery>)

    render(<TransferOwnershipButton project={project as never} />)

    expect(screen.getByRole('button', {name: /loading/i})).toBeDisabled()
  })

  it('submits transfer with normalized target user id', async () => {
    const user = userEvent.setup()

    vi.mocked(useQuery).mockReturnValue({
      data: {pending: false},
      isLoading: false,
    } as ReturnType<typeof useQuery>)

    mockMutate.mockImplementation(
      (_request, options: {onSuccess?: () => void}) => options.onSuccess?.(),
    )

    render(<TransferOwnershipButton project={project as never} />)

    await user.click(screen.getByRole('button', {name: /transfer ownership/i}))
    await user.click(screen.getByRole('button', {name: /select user/i}))
    await user.click(screen.getByRole('button', {name: /submit transfer/i}))

    expect(mockMutate).toHaveBeenCalledWith(
      {
        action: 'transfer',
        payload: {
          target_user: 'user-123',
          target_user_type: 'user_id',
        },
      },
      expect.any(Object),
    )
    expect(mockShowSnackbar).toHaveBeenCalledWith(
      'Ownership transfer request has been sent.',
      {variant: 'success'},
    )
  })

  it('shows error and does not mutate when cancel is requested without transfer id', async () => {
    const user = userEvent.setup()

    vi.mocked(useQuery).mockReturnValue({
      data: {pending: true},
      isLoading: false,
    } as ReturnType<typeof useQuery>)

    render(<TransferOwnershipButton project={project as never} />)

    await user.click(
      screen.getByRole('button', {name: /cancel ownership transfer/i}),
    )
    await user.click(screen.getByRole('button', {name: /cancel pending/i}))

    expect(mockMutate).not.toHaveBeenCalled()
    expect(mockShowSnackbar).toHaveBeenCalledWith(
      'No pending ownership transfer request found.',
      {variant: 'error'},
    )
  })
})
