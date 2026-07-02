import {screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {ComponentProps} from 'react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {render} from '../../utils/test.helper'
import TransferOwnershipDialog from './TransferOwnershipDialog'

vi.mock('../../components/projectSettings/SearchUser', () => ({
  SearchUser: ({
    onUserSelected,
  }: {
    onUserSelected: (user: {user_id: string}) => void
  }) => (
    <button onClick={() => onUserSelected({user_id: 'target-user'})}>
      Select target user
    </button>
  ),
}))

vi.mock('../../components/WarningListBox', () => ({
  WarningListBox: ({texts}: {texts: string[]}) => <div>{texts[0]}</div>,
}))

const defaultProps: ComponentProps<typeof TransferOwnershipDialog> = {
  open: true,
  onClose: vi.fn(),
  isTransferStateLoading: false,
  hasPendingTransfer: false,
  projectName: 'Project One',
  targetUser: null,
  onUserSelected: vi.fn(),
  submitError: null,
  isPending: false,
  activeAction: null,
  canSubmit: true,
  onSubmit: vi.fn(),
  onCancelPendingRequest: vi.fn(),
}

describe('TransferOwnershipDialog', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders transfer mode and triggers select and submit handlers', async () => {
    const user = userEvent.setup()
    const onUserSelected = vi.fn()
    const onSubmit = vi.fn()

    render(
      <TransferOwnershipDialog
        {...defaultProps}
        onUserSelected={onUserSelected}
        onSubmit={onSubmit}
      />,
    )

    expect(screen.getByText(/transfer ownership/i)).toBeInTheDocument()
    expect(
      screen.getByRole('button', {name: /request transfer/i}),
    ).toBeEnabled()

    await user.click(screen.getByRole('button', {name: /select target user/i}))
    await user.click(screen.getByRole('button', {name: /request transfer/i}))

    expect(onUserSelected).toHaveBeenCalledWith({user_id: 'target-user'})
    expect(onSubmit).toHaveBeenCalledOnce()
  })

  it('renders pending transfer mode and triggers cancel handler', async () => {
    const user = userEvent.setup()
    const onCancelPendingRequest = vi.fn()

    render(
      <TransferOwnershipDialog
        {...defaultProps}
        hasPendingTransfer
        pendingTargetUserName='owner-2'
        onCancelPendingRequest={onCancelPendingRequest}
      />,
    )

    expect(screen.getByText(/cancel ownership transfer/i)).toBeInTheDocument()
    expect(screen.getByText(/target user: owner-2/i)).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', {name: /cancel pending request/i}),
    )

    expect(onCancelPendingRequest).toHaveBeenCalledOnce()
  })

  it('shows submit error and loading state', () => {
    render(
      <TransferOwnershipDialog
        {...defaultProps}
        submitError='Something went wrong'
        isTransferStateLoading
      />,
    )

    expect(screen.getByText('Something went wrong')).toBeInTheDocument()
    expect(screen.getByRole('progressbar')).toBeInTheDocument()
  })
})
