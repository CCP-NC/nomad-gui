import {screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {ComponentProps} from 'react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {render} from '../../utils/test.helper'
import OwnershipActionButton from './OwnershipActionButton'

const defaultProps: ComponentProps<typeof OwnershipActionButton> = {
  open: false,
  onOpen: vi.fn(),
  onClose: vi.fn(),
  resourceType: 'project',
  resourceName: 'Project A',
  pendingSourceUserName: undefined,
  submitError: null,
  isPending: false,
  activeAction: null,
  onSubmit: vi.fn(),
}

describe('components/ownership/OwnershipActionButton', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('calls onOpen when clicking ownership transfer button', async () => {
    const user = userEvent.setup()
    const onOpen = vi.fn()

    render(<OwnershipActionButton {...defaultProps} onOpen={onOpen} />)

    await user.click(screen.getByRole('button', {name: /ownership transfer/i}))

    expect(onOpen).toHaveBeenCalledOnce()
  })

  it('renders dialog content and submits accept/refuse actions', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    const onClose = vi.fn()

    render(
      <OwnershipActionButton
        {...defaultProps}
        open
        pendingSourceUserName='source-owner'
        onSubmit={onSubmit}
        onClose={onClose}
      />,
    )

    expect(
      screen.getByText(/respond to project ownership transfer/i),
    ).toBeInTheDocument()
    expect(screen.getByText(/source-owner has asked you/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', {name: /accept ownership/i}))
    await user.click(screen.getByRole('button', {name: /refuse ownership/i}))
    await user.click(screen.getByRole('button', {name: /close/i}))

    expect(onSubmit).toHaveBeenNthCalledWith(1, 'accept')
    expect(onSubmit).toHaveBeenNthCalledWith(2, 'refuse')
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('shows loading label and pending action text', () => {
    render(
      <OwnershipActionButton
        {...defaultProps}
        open
        isButtonLoading
        isButtonDisabled
        isPending
        activeAction='accept'
      />,
    )

    expect(screen.getByText('Loading...')).toBeInTheDocument()
    expect(screen.getByRole('button', {name: /accepting/i})).toBeDisabled()
  })
})
