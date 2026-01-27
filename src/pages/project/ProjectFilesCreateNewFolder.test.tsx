/* eslint-disable @typescript-eslint/no-explicit-any */
import {render, screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {useCreateNewFolder} from '../../api/mutations'
import ProjectFilesCreateNewFolder from './ProjectFilesCreateNewFolder'

vi.mock('../../api/mutations', () => ({
  useCreateNewFolder: vi.fn(),
}))

vi.mock('../../components/misc/icons', () => ({
  CreateNewFolderIcon: () => <span data-testid='create-folder-icon' />,
}))

const setup = () => {
  {
    const user = userEvent.setup()
    const renderResult = render(
      <ProjectFilesCreateNewFolder
        projectId='test-project-id'
        targetPath='/test-path'
      />,
    )
    return {user, renderResult}
  }
}
beforeEach(() => {
  vi.clearAllMocks()
})

describe('ProjectFilesCreateNewFolder', () => {
  const projectId = 'test-project-id'
  const targetPath = '/test-path'

  let mutateMock: ReturnType<typeof vi.fn>
  let isPending: boolean

  beforeEach(() => {
    mutateMock = vi.fn()
    isPending = false
    ;(useCreateNewFolder as any).mockReturnValue({
      mutate: mutateMock,
      isPending,
    })
  })

  it('renders the create folder button', () => {
    setup()

    expect(screen.getByRole('button')).toBeInTheDocument()
    expect(screen.getByTestId('create-folder-icon')).toBeInTheDocument()
  })

  it('opens the dialog when the button is clicked', async () => {
    const {user} = setup()

    await user.click(screen.getByRole('button'))
    expect(screen.getByText(/Create new folder/i)).toBeInTheDocument()
  })

  it('closes the dialog when the cancel button is clicked', async () => {
    const {user} = setup()

    await user.click(screen.getByRole('button'))
    await user.click(screen.getByText(/Cancel/i))

    await waitFor(() => {
      expect(screen.queryByText(/Create new folder/i)).not.toBeInTheDocument()
    })
  })

  it('disables the Create Folder button when input is empty or pending', async () => {
    const {renderResult, user} = setup()
    await user.click(screen.getByRole('button'))

    // Empty input
    expect(screen.getByRole('button', {name: /Create Folder/i})).toBeDisabled()

    // Update pending state
    isPending = true
    ;(useCreateNewFolder as any).mockReturnValue({
      mutate: mutateMock,
      isPending,
    })
    renderResult.rerender(
      <ProjectFilesCreateNewFolder
        projectId={projectId}
        targetPath={targetPath}
      />,
    )
    expect(screen.getByRole('button', {name: /Create Folder/i})).toBeDisabled()
  })

  it('enables the Create Folder button when input is nonempty and not pending', async () => {
    const {user} = setup()

    await user.click(screen.getByRole('button'))

    const input = screen.getByPlaceholderText(/Folder Name/)
    await user.type(input, 'NewFolder')

    expect(
      screen.getByRole('button', {name: /Create Folder/i}),
    ).not.toBeDisabled()
  })

  it('calls mutate with the correct data when creating a folder', async () => {
    const {user} = setup()

    await user.click(screen.getByRole('button'))

    const input = screen.getByPlaceholderText(/Folder Name/)
    const folderName = 'TestFolder'
    await user.type(input, folderName)
    await user.click(screen.getByRole('button', {name: /Create Folder/i}))

    await waitFor(() => {
      expect(mutateMock).toHaveBeenCalledWith(
        {targetPath, folderName},
        expect.any(Object),
      )
    })
  })
  it('allow creating new folder using the enter keystroke', async () => {
    const {user} = setup()

    await user.click(screen.getByRole('button'))

    const input = screen.getByPlaceholderText(/Folder Name/)
    const folderName = 'TestFolder'
    await user.type(input, folderName)
    await user.keyboard('{Enter}')

    await waitFor(() => {
      expect(mutateMock).toHaveBeenCalledWith(
        {targetPath, folderName},
        expect.any(Object),
      )
    })
  })
})
