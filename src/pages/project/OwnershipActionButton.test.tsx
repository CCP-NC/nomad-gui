import {screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {useProjectOwnership} from '../../api/mutations'
import {useSnackbar} from '../../components/snackbar/useSnackbar'
import {render} from '../../utils/test.helper'
import OwnershipActionButton from './OwnershipActionButton'

const mockNavigate = vi.fn()
const mockMutate = vi.fn()
const mockShowSnackbar = vi.fn()
const mockShowError = vi.fn()

vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => mockNavigate,
}))

vi.mock('../../api/mutations', () => ({
  useProjectOwnership: vi.fn(),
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

    vi.mocked(useProjectOwnership).mockReturnValue({
      mutate: mockMutate,
      isPending: false,
    } as unknown as ReturnType<typeof useProjectOwnership>)
    vi.mocked(useSnackbar).mockReturnValue({
      showSnackbar: mockShowSnackbar,
      showError: mockShowError,
    } as unknown as ReturnType<typeof useSnackbar>)
  })

  it('accepts an ownership transfer and navigates to the project page', async () => {
    const user = userEvent.setup()

    mockMutate.mockImplementation(
      (_request, options: {onSuccess?: () => void}) => options.onSuccess?.(),
    )

    render(
      <OwnershipActionButton
        project={project as never}
        transferId='transfer-1'
      />,
    )

    await user.click(screen.getByRole('button', {name: /ownership transfer/i}))
    await user.click(screen.getByRole('menuitem', {name: /accept ownership/i}))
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
      expect(mockNavigate).toHaveBeenCalledWith({
        to: '/projects/$projectId',
        params: {projectId: 'upload-1'},
      })
    })
    expect(mockShowError).not.toHaveBeenCalled()
  })

  it('allows refusing from the action menu and navigates back to projects', async () => {
    const user = userEvent.setup()

    mockMutate.mockImplementation(
      (_request, options: {onSuccess?: () => void}) => options.onSuccess?.(),
    )

    render(
      <OwnershipActionButton
        project={project as never}
        transferId='transfer-1'
      />,
    )

    await user.click(screen.getByRole('button', {name: /ownership transfer/i}))
    await user.click(screen.getByRole('menuitem', {name: /refuse ownership/i}))
    await user.click(screen.getByRole('button', {name: /refuse ownership/i}))

    await waitFor(() => {
      expect(mockMutate).toHaveBeenCalledWith(
        {action: 'refuse', transfer_id: 'transfer-1'},
        expect.any(Object),
      )
      expect(mockShowSnackbar).toHaveBeenCalledWith(
        'Ownership transfer request refused.',
        {variant: 'success'},
      )
      expect(mockNavigate).toHaveBeenCalledWith({to: '/projects', search: {}})
    })
    expect(mockShowError).not.toHaveBeenCalled()
  })
})
