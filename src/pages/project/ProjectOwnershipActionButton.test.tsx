import {screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {useOwnership} from '../../api/mutations'
import {useSnackbar} from '../../components/snackbar/useSnackbar'
import {render} from '../../utils/test.helper'
import ProjectOwnershipActionButton from './ProjectOwnershipActionButton'

const mockMutate = vi.fn()
const mockShowSnackbar = vi.fn()
const mockShowError = vi.fn()

vi.mock('../../api/mutations', () => ({
  useOwnership: vi.fn(),
}))

vi.mock('../../components/snackbar/useSnackbar', () => ({
  useSnackbar: vi.fn(),
}))

const project = {
  upload_id: 'upload-1',
  upload_name: 'Project A',
}

describe('OwnershipActionButton', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    vi.mocked(useOwnership).mockReturnValue({
      mutate: mockMutate,
      isPending: false,
    } as unknown as ReturnType<typeof useOwnership>)
    vi.mocked(useSnackbar).mockReturnValue({
      showSnackbar: mockShowSnackbar,
      showError: mockShowError,
    } as unknown as ReturnType<typeof useSnackbar>)
  })

  it('accepts an ownership transfer', async () => {
    const user = userEvent.setup()

    mockMutate.mockImplementation(
      (_request, options: {onSuccess?: () => void}) => options.onSuccess?.(),
    )

    render(
      <ProjectOwnershipActionButton
        project={project as never}
        transferId='transfer-1'
      />,
    )

    await user.click(screen.getByRole('button', {name: /ownership transfer/i}))
    await user.click(screen.getByRole('button', {name: /accept ownership/i}))

    await waitFor(() => {
      expect(mockMutate).toHaveBeenCalledWith(
        {action: 'accept', transfer_id: 'transfer-1'},
        expect.any(Object),
      )
      expect(mockShowSnackbar).toHaveBeenCalledWith(
        'Ownership transfer accepted. You are now the owner.',
        {variant: 'success'},
      )
    })
    expect(mockShowError).not.toHaveBeenCalled()
  })

  it('allows refusing from the dialog', async () => {
    const user = userEvent.setup()

    mockMutate.mockImplementation(
      (_request, options: {onSuccess?: () => void}) => options.onSuccess?.(),
    )

    render(
      <ProjectOwnershipActionButton
        project={project as never}
        transferId='transfer-1'
      />,
    )

    await user.click(screen.getByRole('button', {name: /ownership transfer/i}))
    await user.click(screen.getByRole('button', {name: /refuse ownership/i}))

    await waitFor(() => {
      expect(mockMutate).toHaveBeenCalledWith(
        {action: 'refuse', transfer_id: 'transfer-1'},
        expect.any(Object),
      )
      expect(mockShowSnackbar).toHaveBeenCalledWith(
        'Ownership transfer refused.',
        {variant: 'success'},
      )
    })
    expect(mockShowError).not.toHaveBeenCalled()
  })
})
