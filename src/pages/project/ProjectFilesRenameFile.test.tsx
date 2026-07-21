import {screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {describe, expect, it, vi} from 'vitest'

import {renderWithRouter} from '../../utils/test.helper'
import ProjectFilesRenameFile from './ProjectFilesRenameFile'

const mockRenameFileMutate = vi.fn()

const mockOnCancel = vi.fn()
const mockOnClose = vi.fn()

vi.mock('../../api/mutations', () => ({
  useRenameFile: () => ({mutate: mockRenameFileMutate}),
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
    <ProjectFilesRenameFile {...baseProps} />,
  )
  return {renderResult, user}
}
describe('ProjectFilesRenameFile', () => {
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
      fileName: 'example-file.txt',
      newFileName: 'new-file-name.txt',
      triggerProcessing: true,
      afterSuccess: mockOnClose,
      filePath: '/example/path',
    })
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
})
