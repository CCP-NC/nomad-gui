import {screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {describe, expect, it, vi} from 'vitest'

import {renderWithRouter} from '../../utils/test.helper'
import ProjectFilesRenameFileOrFolder from './ProjectFilesRenameFileOrFolder'

const mockRenameFileMutate = vi.fn()

const mockOnCancel = vi.fn()
const mockOnClose = vi.fn()

vi.mock('../../api/mutations', () => ({
  useRenameFileOrFolder: () => ({mutate: mockRenameFileMutate}),
}))

vi.mock('../../components/project/useProjectAutoReprocess', () => ({
  useProjectAutoReprocess: () => [true, vi.fn()],
}))

vi.mock('../../hooks/useEntryReferences', () => ({
  default: vi.fn(() => [
    {
      main_author: {name: 'user', user_id: 'abc'},
      mainfile: 'reference0.yaml',
      upload_id: 'reference_upload_0',
      upload_name: 'ref0',
    },
    {
      main_author: {name: 'user', user_id: 'abc'},
      mainfile: 'reference1.yaml',
      upload_id: 'reference_upload_1',
      upload_name: 'ref0',
    },
  ]),
}))

beforeEach(() => {
  vi.clearAllMocks()
})
const setup = async () => {
  const baseProps = {
    rowToRename: {
      name: 'example-file.txt',
      entry: {entry_id: 'entry1', upload_id: 'upload123'},
      path: '/example/path',
      size: 1024,
    },
    onCancel: mockOnCancel,
    onClose: mockOnClose,
    uploadId: 'upload123',
  }
  const user = userEvent.setup()
  const renderResult = await renderWithRouter(
    <ProjectFilesRenameFileOrFolder {...baseProps} />,
  )
  return {renderResult, user}
}
describe('ProjectFilesRenameFileOrFolder', () => {
  it('renders the dialog with correct input value', async () => {
    await setup()
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByDisplayValue('example-file.txt')).toBeInTheDocument()
  })

  it('calls onCancel when Cancel button is clicked', async () => {
    const {user} = await setup()
    await user.click(screen.getByText('Cancel'))
    expect(mockOnCancel).toHaveBeenCalledOnce()
  })

  it('disables Rename File button when input is empty', async () => {
    const {user} = await setup()
    const input = screen.getByDisplayValue('example-file.txt')
    await user.clear(input)
    const renameButton = screen.getByText('Rename File')
    expect(renameButton).toBeDisabled()
  })

  it('disables Rename File button when input value is unchanged', async () => {
    await setup()
    const renameButton = screen.getByText('Rename File')
    expect(renameButton).toBeDisabled()
  })

  it('calls renameFileMutation.mutate with correct arguments when Rename File button is clicked', async () => {
    const {user} = await setup()
    const input = screen.getByDisplayValue('example-file.txt')
    await user.click(input)
    await user.clear(input)
    await user.keyboard('new-file-name.txt')
    const renameButton = screen.getByText('Rename File')
    await user.click(renameButton)
    expect(mockRenameFileMutate).toHaveBeenCalledWith({
      oldName: 'example-file.txt',
      newName: 'new-file-name.txt',
      triggerProcessing: true,
      isFolder: false,
      afterSuccess: mockOnClose,
      path: '/example/path',
    })
  })
  it('calls renameFileMutation.mutate when Enter is pressed in the name input and the form is valid', async () => {
    const {user} = await setup()
    const input = screen.getByDisplayValue('example-file.txt')
    await user.clear(input)
    await user.type(input, 'new-file-name.txt{Enter}')
    expect(mockRenameFileMutate).toHaveBeenCalledWith({
      oldName: 'example-file.txt',
      newName: 'new-file-name.txt',
      triggerProcessing: true,
      isFolder: false,
      afterSuccess: mockOnClose,
      path: '/example/path',
    })
  })

  it('does not confirm on Enter when the input is unchanged', async () => {
    const {user} = await setup()
    const input = screen.getByDisplayValue('example-file.txt')
    await user.click(input)
    await user.keyboard('{Enter}')
    expect(mockRenameFileMutate).not.toHaveBeenCalled()
  })

  it('does not confirm on Enter when the name is invalid', async () => {
    const {user} = await setup()
    const input = screen.getByDisplayValue('example-file.txt')
    await user.clear(input)
    await user.type(input, 'path/report.csv{Enter}')
    expect(mockRenameFileMutate).not.toHaveBeenCalled()
  })

  it('Show the list of references', async () => {
    await setup()
    expect(await screen.findByText('reference0.yaml')).toBeVisible()
    expect(await screen.findByText('reference1.yaml')).toBeVisible()
    expect(screen.getByText('reference_upload_0')).toBeVisible()
    expect(screen.getByText('reference_upload_1')).toBeVisible()
  })
  it('should show the entry being renamed', async () => {
    await setup()
    expect(screen.getByText('Entry being renamed')).toBeVisible()
    expect(screen.getByText('example-file.txt')).toBeVisible()
    expect(screen.getByText('upload123')).toBeVisible()
  })

  it('renders folder-specific title and button label when renaming a folder', async () => {
    await renderWithRouter(
      <ProjectFilesRenameFileOrFolder
        rowToRename={
          {
            name: 'my-folder',
            path: '/example/my-folder',
            m_is: 'Directory',
          } as any
        }
        onCancel={mockOnCancel}
        onClose={mockOnClose}
        uploadId='upload123'
      />,
    )

    expect(screen.getByText('Rename folder')).toBeInTheDocument()
    expect(
      screen.getByRole('button', {name: 'Rename Folder'}),
    ).toBeInTheDocument()
  })

  it('calls renameFileMutation.mutate with the folder path when renaming a folder', async () => {
    const user = userEvent.setup()
    await renderWithRouter(
      <ProjectFilesRenameFileOrFolder
        rowToRename={
          {
            name: 'my-folder',
            path: '/example/my-folder',
            m_is: 'Directory',
          } as any
        }
        onCancel={mockOnCancel}
        onClose={mockOnClose}
        uploadId='upload123'
      />,
    )

    const input = screen.getByDisplayValue('my-folder')
    await user.clear(input)
    await user.keyboard('renamed-folder')
    await user.click(screen.getByRole('button', {name: 'Rename Folder'}))

    expect(mockRenameFileMutate).toHaveBeenCalledWith({
      oldName: 'my-folder',
      newName: 'renamed-folder',
      triggerProcessing: true,
      isFolder: true,
      afterSuccess: mockOnClose,
      path: '/example/my-folder',
    })
  })

  // Directory rows returned by the graph API never have a `path` (see
  // `getRowPath` in `utils/filePaths.ts`), unlike file rows. The dialog
  // must reconstruct it from the folder currently being browsed (here the
  // root, since the test router has no `_splat` route param) instead of
  // sending `path: undefined` to the rename mutation.
  it('reconstructs the source path from the current folder when renaming a folder row with no path', async () => {
    const user = userEvent.setup()
    await renderWithRouter(
      <ProjectFilesRenameFileOrFolder
        rowToRename={{name: 'my-folder', m_is: 'Directory'} as any}
        onCancel={mockOnCancel}
        onClose={mockOnClose}
        uploadId='upload123'
      />,
    )

    const input = screen.getByDisplayValue('my-folder')
    await user.clear(input)
    await user.keyboard('renamed-folder')
    await user.click(screen.getByRole('button', {name: 'Rename Folder'}))

    expect(mockRenameFileMutate).toHaveBeenCalledWith({
      oldName: 'my-folder',
      newName: 'renamed-folder',
      triggerProcessing: true,
      isFolder: true,
      afterSuccess: mockOnClose,
      path: 'my-folder',
    })
  })
})
