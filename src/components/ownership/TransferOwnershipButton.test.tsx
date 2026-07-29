import {screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {ComponentProps} from 'react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {render} from '../../utils/test.helper'
import TransferOwnershipButton from './TransferOwnershipButton'

vi.mock('../projectSettings/SearchUser', () => ({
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

vi.mock('../WarningListBox', () => ({
  WarningListBox: ({texts}: {texts: string[]}) => <div>{texts[0]}</div>,
}))

const defaultProps: ComponentProps<typeof TransferOwnershipButton> = {
  onOpen: vi.fn(),
  open: true,
  onClose: vi.fn(),
  isTransferStateLoading: false,
  hasPendingTransfer: false,
  resourceType: 'project',
  resourceName: 'Project One',
  targetUser: null,
  onUserSelected: vi.fn(),
  warningTexts: ['warning'],
  submitError: null,
  isPending: false,
  activeAction: null,
  canSubmit: true,
  onSubmit: vi.fn(),
  onCancelPendingRequest: vi.fn(),
}

describe('components/ownership/TransferOwnershipButton', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders transfer mode and triggers select and submit handlers', async () => {
    const user = userEvent.setup()
    const onUserSelected = vi.fn()
    const onSubmit = vi.fn()

    render(
      <TransferOwnershipButton
        {...defaultProps}
        onUserSelected={onUserSelected}
        onSubmit={onSubmit}
      />,
    )

    expect(
      screen.getByRole('heading', {name: /transfer ownership/i}),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/choose who should take ownership of project/i),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', {name: /select target user/i}))
    await user.click(screen.getByRole('button', {name: /request transfer/i}))

    expect(onUserSelected).toHaveBeenCalledWith({user_id: 'target-user'})
    expect(onSubmit).toHaveBeenCalledOnce()
  })

  it('renders pending transfer mode and triggers cancel handler', async () => {
    const user = userEvent.setup()
    const onCancelPendingRequest = vi.fn()

    render(
      <TransferOwnershipButton
        {...defaultProps}
        hasPendingTransfer
        pendingTargetUserName='owner-2'
        onCancelPendingRequest={onCancelPendingRequest}
      />,
    )

    expect(
      screen.getByRole('heading', {name: /cancel ownership transfer/i}),
    ).toBeInTheDocument()
    expect(screen.getByText(/target user: owner-2/i)).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', {name: /cancel pending request/i}),
    )

    expect(onCancelPendingRequest).toHaveBeenCalledOnce()
  })

  it('shows submit error and loading state', () => {
    render(
      <TransferOwnershipButton
        {...defaultProps}
        submitError='Something went wrong'
        isTransferStateLoading
      />,
    )

    expect(screen.getByText('Something went wrong')).toBeInTheDocument()
    expect(screen.getByRole('progressbar')).toBeInTheDocument()
  })
})
