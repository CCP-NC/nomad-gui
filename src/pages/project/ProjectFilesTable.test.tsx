import {act} from 'react'
import {fireEvent, screen} from '@testing-library/react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {DirectoryResponse} from '../../models/graphResponseModels'
import {ENV} from '../../utils/env'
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
const mockLocationAssign = vi.fn()

vi.mock('../../api/mutations', () => ({
  useFileUpload: () => ({mutateAsync: mockMutateFileUpload}),
  useCreateNewFolder: () => ({mutateAsync: mockMutateCreateNewFolder}),
}))

vi.mock('./ProjectFilesDeleteDialog', () => ({default: () => null}))

vi.mock('../../components/table/RoutingTable', async () => {
  const React = await import('react')

  return {
    default: ({data, rowContextMenuItems, toolbarSelectActions}: any) => {
      const firstRow = data[0]
      const clickContextDownload = () => {
        const items = rowContextMenuItems?.(firstRow) ?? []
        const downloadItem = items.find(
          (item: React.ReactElement) => item.key === 'download',
        )
        downloadItem?.props.onClick()
      }
      const clickToolbarDownload = () => {
        const actions = toolbarSelectActions?.({
          getSelectedRowModel: () => ({rows: [{original: firstRow}]}),
          resetRowSelection: vi.fn(),
        })
        const buttons = React.Children.toArray(actions?.props.children)
        ;(buttons[0] as React.ReactElement)?.props.onClick()
      }

      return React.createElement(
        'div',
        null,
        React.createElement(
          'button',
          {type: 'button', onClick: clickContextDownload},
          'context download',
        ),
        React.createElement(
          'button',
          {type: 'button', onClick: clickToolbarDownload},
          'toolbar download',
        ),
      )
    },
  }
})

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
  vi.stubGlobal('location', {assign: mockLocationAssign})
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

describe('ProjectFilesTable – download', () => {
  const data = {
    'CHG.gz': {m_is: 'File', size: 10},
  } as unknown as DirectoryResponse

  it('includes the raw segment in the context menu download URL', async () => {
    await renderWithRouter(
      <ProjectFilesTable
        {...defaultProps}
        path='1tXToWt3Qbq2Xr5UYCscrw/mp-1883'
        data={data}
      />,
    )

    fireEvent.click(screen.getByRole('button', {name: 'context download'}))

    expect(mockLocationAssign).toHaveBeenCalledWith(
      `${ENV.API_URL}/uploads/test-project/raw/1tXToWt3Qbq2Xr5UYCscrw/mp-1883/CHG.gz?compress=false`,
    )
  })

  it('includes the raw segment in the toolbar download URL', async () => {
    await renderWithRouter(
      <ProjectFilesTable
        {...defaultProps}
        path='1tXToWt3Qbq2Xr5UYCscrw/mp-1883'
        data={data}
      />,
    )

    fireEvent.click(screen.getByRole('button', {name: 'toolbar download'}))

    expect(mockLocationAssign).toHaveBeenCalledWith(
      `${ENV.API_URL}/uploads/test-project/raw/1tXToWt3Qbq2Xr5UYCscrw/mp-1883/CHG.gz?compress=false`,
    )
  })
})
