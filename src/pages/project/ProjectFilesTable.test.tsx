import {act} from 'react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {DirectoryResponse} from '../../models/graphResponseModels'
import {renderWithRouter, waitFor} from '../../utils/test.helper'
import {makeTestFile} from '../../utils/utils'
import ProjectFilesTable from './ProjectFilesTable'

// Capture the onDrop callback passed to useDropzone so we can invoke it directly,
// bypassing jsdom's incomplete DataTransfer support.
let capturedOnDrop: ((files: File[]) => void) | undefined

vi.mock('react-dropzone', () => ({
  useDropzone: ({onDrop}: {onDrop: (files: File[]) => void}) => {
    capturedOnDrop = onDrop
    return {
      getRootProps: () => ({}),
      getInputProps: () => ({}),
      isDragActive: false,
    }
  },
}))

const mockMutateFileUpload = vi.fn()
const mockMutateCreateNewFolder = vi.fn()

vi.mock('../../api/mutations', () => ({
  useFileUpload: () => ({mutateAsync: mockMutateFileUpload}),
  useCreateNewFolder: () => ({mutateAsync: mockMutateCreateNewFolder}),
}))

vi.mock('./ProjectFilesDeleteDialog', () => ({default: () => null}))

vi.mock('../../components/snackbar/useSnackbar', () => ({
  useSnackbar: () => ({
    showError: vi.fn(),
  }),
}))

const defaultProps = {
  projectId: 'test-project',
  path: '',
  data: {} as DirectoryResponse,
}

beforeEach(() => {
  vi.clearAllMocks()
  mockMutateFileUpload.mockResolvedValue(undefined)
  mockMutateCreateNewFolder.mockResolvedValue(undefined)
})

describe('ProjectFilesTable – file drop', () => {
  it('flat files at root: calls mutateFileUpload once with empty target path, no folder creation', async () => {
    await renderWithRouter(<ProjectFilesTable {...defaultProps} />)

    await act(async () => {
      capturedOnDrop!([makeTestFile('a.txt'), makeTestFile('b.txt')])
    })

    await waitFor(() => expect(mockMutateFileUpload).toHaveBeenCalledOnce())
    expect(mockMutateFileUpload).toHaveBeenCalledWith(
      expect.objectContaining({
        targetPath: '',
        overwriteIfExists: false,
        triggerProcessing: true,
        autoDecompress: true,
      }),
    )
    expect(mockMutateCreateNewFolder).not.toHaveBeenCalled()
  })

  it('flat files at a sub-path: uses the encoded path as the upload target', async () => {
    await renderWithRouter(
      <ProjectFilesTable {...defaultProps} path='my/folder' />,
    )

    await act(async () => {
      capturedOnDrop!([makeTestFile('a.txt')])
    })

    await waitFor(() =>
      expect(mockMutateFileUpload).toHaveBeenCalledWith(
        expect.objectContaining({targetPath: 'my/folder'}),
      ),
    )
  })

  it('files in multiple directories: creates each directory and uploads to each separately', async () => {
    await renderWithRouter(<ProjectFilesTable {...defaultProps} />)

    await act(async () => {
      capturedOnDrop!([
        makeTestFile('a.txt', 'dirA/a.txt'),
        makeTestFile('b.txt', 'dirB/b.txt'),
      ])
    })

    await waitFor(() => {
      expect(mockMutateCreateNewFolder).toHaveBeenCalledTimes(2)
      expect(mockMutateFileUpload).toHaveBeenCalledTimes(2)
    })

    expect(mockMutateFileUpload).toHaveBeenCalledWith(
      expect.objectContaining({targetPath: 'dirA', triggerProcessing: false}),
    )
    expect(mockMutateFileUpload).toHaveBeenCalledWith(
      expect.objectContaining({targetPath: 'dirB', triggerProcessing: true}),
    )
  })
})
