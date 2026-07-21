/* eslint-disable @typescript-eslint/no-explicit-any */
import {render, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {useCreateNewFolder} from '../../api/mutations'
import NewFolderDialog from './NewFolderDialog'

vi.mock('../../api/mutations', () => ({
  useCreateNewFolder: vi.fn(),
}))

vi.mock('./useProjectAutoReprocess', () => ({
  useProjectAutoReprocess: () => [true, vi.fn()],
}))

const projectId = 'test-project-id'
const targetPath = '/test-path'

const renderDialog = (
  props?: Partial<{open: boolean; onSuccess: () => void}>,
) => {
  const onClose = vi.fn()
  const utils = render(
    <NewFolderDialog
      open={props?.open ?? true}
      onClose={onClose}
      projectId={projectId}
      targetPath={targetPath}
      onSuccess={props?.onSuccess}
    />,
  )
  return {...utils, onClose}
}

let mutateMock: ReturnType<typeof vi.fn>
let isPending: boolean

beforeEach(() => {
  vi.clearAllMocks()
  mutateMock = vi.fn()
  isPending = false
  ;(useCreateNewFolder as any).mockReturnValue({
    mutate: mutateMock,
    isPending,
  })
})

const user = userEvent.setup()

describe('NewFolderDialog', () => {
  it('renders the dialog when open', () => {
    renderDialog()
    expect(screen.getByText(/Create new folder/i)).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/Folder Name/)).toBeInTheDocument()
  })

  it('calls onClose when the cancel button is clicked', async () => {
    const {onClose} = renderDialog()
    await user.click(screen.getByRole('button', {name: /Cancel/i}))
    expect(onClose).toHaveBeenCalled()
  })

  it('disables the Create Folder button when input is empty', () => {
    renderDialog()
    expect(screen.getByRole('button', {name: /Create Folder/i})).toBeDisabled()
  })

  it('disables the Create Folder button when mutation is pending', async () => {
    isPending = true
    ;(useCreateNewFolder as any).mockReturnValue({
      mutate: mutateMock,
      isPending,
    })
    renderDialog()

    const input = screen.getByPlaceholderText(/Folder Name/)
    await user.type(input, 'NewFolder')

    expect(screen.getByRole('button', {name: /Create Folder/i})).toBeDisabled()
  })

  it('enables the Create Folder button when input is nonempty and not pending', async () => {
    renderDialog()

    const input = screen.getByPlaceholderText(/Folder Name/)
    await user.type(input, 'NewFolder')

    expect(
      screen.getByRole('button', {name: /Create Folder/i}),
    ).not.toBeDisabled()
  })

  it('calls mutate with the correct data when creating a folder', async () => {
    renderDialog()

    const input = screen.getByPlaceholderText(/Folder Name/)
    const folderName = 'TestFolder'
    await user.type(input, folderName)
    await user.click(screen.getByRole('button', {name: /Create Folder/i}))

    await waitFor(() => {
      expect(mutateMock).toHaveBeenCalledWith(
        {targetPath, folderName, triggerProcessing: true},
        expect.any(Object),
      )
    })
  })

  it('allows creating a new folder using the enter keystroke', async () => {
    renderDialog()

    const input = screen.getByPlaceholderText(/Folder Name/)
    const folderName = 'TestFolder'
    await user.type(input, folderName)
    await user.keyboard('{Enter}')

    await waitFor(() => {
      expect(mutateMock).toHaveBeenCalledWith(
        {targetPath, folderName, triggerProcessing: true},
        expect.any(Object),
      )
    })
  })

  it('calls onSuccess and onClose after successful mutation', async () => {
    mutateMock.mockImplementation((_args, opts) => {
      opts?.onSuccess?.()
    })
    const onSuccess = vi.fn()
    const {onClose} = renderDialog({onSuccess})

    const input = screen.getByPlaceholderText(/Folder Name/)
    await user.type(input, 'NewFolder')
    await user.click(screen.getByRole('button', {name: /Create Folder/i}))

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalled()
      expect(onClose).toHaveBeenCalled()
    })
  })
})
