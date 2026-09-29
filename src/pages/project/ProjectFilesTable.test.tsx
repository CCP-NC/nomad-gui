import {fireEvent, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {act} from 'react'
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
const mockPrefetchEntry = vi.fn()
const mockCancelEntryPrefetch = vi.fn()
const mockRefreshBrowserAuth = vi.fn()
const mockShowError = vi.fn()

vi.mock('../../utils/authCookie', () => ({
  refreshBrowserAuth: (...args: unknown[]) => mockRefreshBrowserAuth(...args),
}))

vi.mock('../../api/mutations', () => ({
  useFileUpload: () => ({mutateAsync: mockMutateFileUpload}),
  useCreateNewFolder: () => ({mutateAsync: mockMutateCreateNewFolder}),
}))

vi.mock('../../hooks/useUserGroups', () => ({
  useUserGroups: () => ({
    userGroups: [],
    refetchUserGroups: vi.fn(),
  }),
}))

vi.mock('../../hooks/useEntryServerLayoutPrefetch', () => ({
  default: () => ({
    cancelEntryPrefetch: mockCancelEntryPrefetch,
    prefetchEntry: mockPrefetchEntry,
  }),
}))

vi.mock('./ProjectFilesDeleteDialog', () => ({default: () => null}))

vi.mock('./ProjectFilesCopyMoveFileDialog', async () => {
  const React = await import('react')
  return {
    default: ({mode, rowToMove}: any) =>
      React.createElement(
        'div',
        {'data-testid': mode === 'move' ? 'move-dialog' : 'copy-dialog'},
        rowToMove?.name,
      ),
  }
})

vi.mock('./ProjectFilesRenameFileOrFolder', async () => {
  const React = await import('react')
  return {
    default: ({rowToRename}: any) =>
      React.createElement(
        'div',
        {'data-testid': 'rename-dialog'},
        rowToRename?.name,
      ),
  }
})

vi.mock('../../components/table/RoutingTable', async () => {
  const React = await import('react')

  return {
    default: ({
      data,
      getRowLink,
      columns,
      rowContextMenuItems,
      toolbarSelectActions,
    }: any) => {
      const firstRow = data[0]
      const contextMenuItem = (key: string) => {
        const items = rowContextMenuItems?.(firstRow) ?? []
        return items.find((item: React.ReactElement) => item?.key === key)
      }
      const contextMenuButton = (key: string, label: string) => {
        const item = contextMenuItem(key)
        return React.createElement(
          'button',
          {
            type: 'button',
            disabled: Boolean(item?.props.disabled),
            onClick: () => item?.props.onClick?.(),
          },
          label,
        )
      }
      const toolbarButtons = () => {
        const actions = toolbarSelectActions?.({
          getSelectedRowModel: () => ({rows: [{original: firstRow}]}),
          resetRowSelection: vi.fn(),
        })
        return React.Children.toArray(
          actions?.props.children,
        ) as React.ReactElement[]
      }
      const clickToolbarDownload = () => {
        toolbarButtons()[0]?.props.onClick()
      }

      return React.createElement(
        'div',
        null,
        contextMenuButton('download', 'context download'),
        contextMenuButton('move', 'context move'),
        contextMenuButton('copy', 'context copy'),
        contextMenuButton('rename', 'context rename'),
        contextMenuButton('delete', 'context delete'),
        React.createElement(
          'button',
          {type: 'button', onClick: clickToolbarDownload},
          'toolbar download',
        ),
        getRowLink &&
          React.createElement('output', {
            'data-testid': 'row-link',
            'data-to': getRowLink(firstRow)?.to,
          }),
        firstRow &&
          columns?.[0]?.Cell?.({
            cell: {row: {original: firstRow}},
          }),
      )
    },
  }
})

vi.mock('../../components/snackbar/useSnackbar', () => ({
  useSnackbar: () => ({
    showError: mockShowError,
  }),
}))

const defaultProps = {
  projectId: 'test-project',
  path: '',
  data: {} as DirectoryResponse,
  // Matches the signed-in user from MockAuthProvider.
  project: {
    published: false,
    main_author: {user_id: 'testuser-id'},
  },
}

beforeEach(() => {
  vi.clearAllMocks()
  vi.stubGlobal('location', {assign: mockLocationAssign})
  mockRefreshBrowserAuth.mockResolvedValue(true)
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
    let finishRefresh: () => void = () => {}
    mockRefreshBrowserAuth.mockReturnValue(
      new Promise<boolean>((resolve) => {
        finishRefresh = () => resolve(true)
      }),
    )
    await renderWithRouter(
      <ProjectFilesTable
        {...defaultProps}
        path='1tXToWt3Qbq2Xr5UYCscrw/mp-1883'
        data={data}
      />,
    )

    fireEvent.click(screen.getByRole('button', {name: 'context download'}))

    expect(mockRefreshBrowserAuth).toHaveBeenCalledOnce()
    expect(mockLocationAssign).not.toHaveBeenCalled()
    finishRefresh()

    await waitFor(() => {
      expect(mockLocationAssign).toHaveBeenCalledWith(
        `${ENV.API_URL}/uploads/test-project/raw/1tXToWt3Qbq2Xr5UYCscrw/mp-1883/CHG.gz?compress=false`,
      )
    })
  })

  it.each(['context download', 'toolbar download'])(
    'blocks %s and explains recovery when renewal fails',
    async (buttonName) => {
      mockRefreshBrowserAuth.mockResolvedValue(false)
      await renderWithRouter(
        <ProjectFilesTable {...defaultProps} data={data} />,
      )

      fireEvent.click(screen.getByRole('button', {name: buttonName}))

      await waitFor(() => {
        expect(mockShowError).toHaveBeenCalledWith(
          'Could not renew your session. Check your connection and retry. If the problem persists, sign out and sign in again.',
        )
      })
      expect(mockLocationAssign).not.toHaveBeenCalled()
    },
  )

  it('includes the raw segment in the toolbar download URL', async () => {
    await renderWithRouter(
      <ProjectFilesTable
        {...defaultProps}
        path='1tXToWt3Qbq2Xr5UYCscrw/mp-1883'
        data={data}
      />,
    )

    fireEvent.click(screen.getByRole('button', {name: 'toolbar download'}))

    await waitFor(() => {
      expect(mockRefreshBrowserAuth).toHaveBeenCalledOnce()
      expect(mockLocationAssign).toHaveBeenCalledWith(
        `${ENV.API_URL}/uploads/test-project/raw/1tXToWt3Qbq2Xr5UYCscrw/mp-1883/CHG.gz?compress=false`,
      )
    })
  })
})

describe('ProjectFilesTable – move and copy', () => {
  const data = {
    'CHG.gz': {m_is: 'File', size: 10},
  } as unknown as DirectoryResponse

  it('does not render the move or copy dialog until a row action is triggered', async () => {
    await renderWithRouter(<ProjectFilesTable {...defaultProps} data={data} />)

    expect(screen.queryByTestId('move-dialog')).not.toBeInTheDocument()
    expect(screen.queryByTestId('copy-dialog')).not.toBeInTheDocument()
  })

  it('opens the move dialog for the clicked row when the move context menu item is used', async () => {
    const user = userEvent.setup()
    await renderWithRouter(<ProjectFilesTable {...defaultProps} data={data} />)

    await user.click(screen.getByRole('button', {name: 'context move'}))

    expect(screen.getByTestId('move-dialog')).toHaveTextContent('CHG.gz')
    expect(screen.queryByTestId('copy-dialog')).not.toBeInTheDocument()
  })

  it('opens the copy dialog for the clicked row when the copy context menu item is used', async () => {
    const user = userEvent.setup()
    await renderWithRouter(<ProjectFilesTable {...defaultProps} data={data} />)

    await user.click(screen.getByRole('button', {name: 'context copy'}))

    expect(screen.getByTestId('copy-dialog')).toHaveTextContent('CHG.gz')
    expect(screen.queryByTestId('move-dialog')).not.toBeInTheDocument()
  })

  it('opens the copy dialog for a directory row', async () => {
    const user = userEvent.setup()
    const folderData = {
      'my-folder': {m_is: 'Directory', size: 0},
    } as unknown as DirectoryResponse

    await renderWithRouter(
      <ProjectFilesTable {...defaultProps} data={folderData} />,
    )

    await user.click(screen.getByRole('button', {name: 'context copy'}))

    expect(screen.getByTestId('copy-dialog')).toHaveTextContent('my-folder')
  })

  it('opens the move dialog for a directory row', async () => {
    const user = userEvent.setup()
    const folderData = {
      'my-folder': {m_is: 'Directory', size: 0},
    } as unknown as DirectoryResponse

    await renderWithRouter(
      <ProjectFilesTable {...defaultProps} data={folderData} />,
    )

    await user.click(screen.getByRole('button', {name: 'context move'}))

    expect(screen.getByTestId('move-dialog')).toHaveTextContent('my-folder')
  })

  it('opens the rename dialog for a directory row', async () => {
    const user = userEvent.setup()
    const folderData = {
      'my-folder': {m_is: 'Directory', size: 0},
    } as unknown as DirectoryResponse

    await renderWithRouter(
      <ProjectFilesTable {...defaultProps} data={folderData} />,
    )

    await user.click(screen.getByRole('button', {name: 'context rename'}))

    expect(screen.getByTestId('rename-dialog')).toHaveTextContent('my-folder')
  })

  it('disables changes when the signed-in user cannot write', async () => {
    await renderWithRouter(
      <ProjectFilesTable
        {...defaultProps}
        data={data}
        project={{
          published: false,
          main_author: {user_id: 'someone-else'},
          coauthors: [{user_id: 'another-person'}],
        }}
      />,
    )

    expect(screen.getByRole('button', {name: 'context rename'})).toBeDisabled()
    expect(screen.getByRole('button', {name: 'context move'})).toBeDisabled()
    expect(screen.getByRole('button', {name: 'context copy'})).toBeDisabled()
    expect(screen.getByRole('button', {name: 'context delete'})).toBeDisabled()
    expect(screen.getByRole('button', {name: 'context download'})).toBeEnabled()

    await act(async () => {
      capturedOnDrop!([makeTestFile('a.txt')])
    })
    expect(mockMutateFileUpload).not.toHaveBeenCalled()
  })
})

describe('ProjectFilesTable – entry navigation', () => {
  const data = {
    'entry.json': {
      m_is: 'File',
      size: 10,
      entry: {entry_id: 'entry-id'},
    },
  } as unknown as DirectoryResponse

  it('opens the entry overview from the project overview table', async () => {
    await renderWithRouter(
      <ProjectFilesTable
        {...defaultProps}
        data={data}
        navigatePath={(path) => `files/${path}`}
      />,
    )

    expect(screen.getByTestId('row-link')).toHaveAttribute(
      'data-to',
      '/projects/test-project/entries/entry-id',
    )
    expect(
      screen.getByRole('link', {name: 'open entry overview'}),
    ).toHaveAttribute('href', '/projects/test-project/entries/entry-id')
  })

  it('opens the file view from the Files tab table', async () => {
    await renderWithRouter(
      <ProjectFilesTable {...defaultProps} path='folder' data={data} />,
    )

    expect(screen.getByTestId('row-link')).toHaveAttribute(
      'data-to',
      '../folder/entry.json',
    )
    expect(
      screen.getByRole('link', {name: 'open entry overview'}),
    ).toHaveAttribute('href', '/projects/test-project/entries/entry-id')
  })

  it('prefetches the entry overview when the entry chip receives intent', async () => {
    await renderWithRouter(<ProjectFilesTable {...defaultProps} data={data} />)

    const entryChip = screen.getByRole('link', {name: 'open entry overview'})
    fireEvent.mouseEnter(entryChip)
    fireEvent.focus(entryChip)

    expect(mockPrefetchEntry).toHaveBeenNthCalledWith(1, 'entry-id')
    expect(mockPrefetchEntry).toHaveBeenNthCalledWith(2, 'entry-id')
  })
})
