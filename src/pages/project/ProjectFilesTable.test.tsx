import {screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {act} from 'react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {entryLinkProcessingMessage} from '../../components/project/entryLinkProcessing'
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

const mockNavigate = vi.fn()
vi.mock('@tanstack/react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@tanstack/react-router')>()),
  useNavigate: () => mockNavigate,
}))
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

async function openRowMenu(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', {name: /row actions/i}))
  await screen.findByRole('menu')
}

async function clickRowMenuItem(
  user: ReturnType<typeof userEvent.setup>,
  name: string,
) {
  await openRowMenu(user)
  await user.click(screen.getByRole('menuitem', {name}))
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

    await clickRowMenuItem(userEvent.setup(), 'Download')

    expect(mockRefreshBrowserAuth).toHaveBeenCalledOnce()
    expect(mockLocationAssign).not.toHaveBeenCalled()
    finishRefresh()

    await waitFor(() => {
      expect(mockLocationAssign).toHaveBeenCalledWith(
        `${ENV.API_URL}/uploads/test-project/raw/1tXToWt3Qbq2Xr5UYCscrw/mp-1883/CHG.gz?compress=false`,
      )
    })
  })

  it.each([
    [
      'context menu download',
      (user: ReturnType<typeof userEvent.setup>) =>
        clickRowMenuItem(user, 'Download'),
    ],
    [
      'toolbar download',
      async (user: ReturnType<typeof userEvent.setup>) => {
        await user.click(screen.getByRole('checkbox', {name: /select row/i}))
        await user.click(screen.getByTestId('CloudDownloadIcon'))
      },
    ],
  ])(
    'blocks %s and explains recovery when renewal fails',
    async (_, triggerDownload) => {
      mockRefreshBrowserAuth.mockResolvedValue(false)
      await renderWithRouter(
        <ProjectFilesTable {...defaultProps} data={data} />,
      )

      await triggerDownload(userEvent.setup())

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

    await userEvent
      .setup()
      .click(screen.getByRole('checkbox', {name: /select row/i}))
    await userEvent.setup().click(screen.getByTestId('CloudDownloadIcon'))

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

    await clickRowMenuItem(user, 'Move')

    expect(screen.getByTestId('move-dialog')).toHaveTextContent('CHG.gz')
    expect(screen.queryByTestId('copy-dialog')).not.toBeInTheDocument()
  })

  it('opens the copy dialog for the clicked row when the copy context menu item is used', async () => {
    const user = userEvent.setup()
    await renderWithRouter(<ProjectFilesTable {...defaultProps} data={data} />)

    await clickRowMenuItem(user, 'Copy')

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

    await clickRowMenuItem(user, 'Copy')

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

    await clickRowMenuItem(user, 'Move')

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

    await clickRowMenuItem(user, 'Rename')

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

    await openRowMenu(userEvent.setup())
    for (const name of ['Rename', 'Move', 'Copy', 'Delete']) {
      expect(screen.getByRole('menuitem', {name})).toHaveAttribute(
        'aria-disabled',
        'true',
      )
    }
    expect(
      screen.getByRole('menuitem', {name: 'Download'}),
    ).not.toHaveAttribute('aria-disabled')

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

  it('opens the file view from the project overview table', async () => {
    await renderWithRouter(
      <ProjectFilesTable
        {...defaultProps}
        data={data}
        navigatePath={(path) => `files/${path}`}
      />,
    )

    await userEvent.setup().click(screen.getByText('entry.json'))
    expect(mockNavigate).toHaveBeenCalledWith({to: 'files/entry.json'})
    expect(
      screen.getByRole('link', {name: 'open entry overview'}),
    ).toHaveAttribute('href', '/projects/test-project/entries/entry-id')
  })

  it('opens the file view from the Files tab table', async () => {
    await renderWithRouter(
      <ProjectFilesTable {...defaultProps} path='folder' data={data} />,
    )

    await userEvent.setup().click(screen.getByText('entry.json'))
    expect(mockNavigate).toHaveBeenCalledWith({to: '../folder/entry.json'})
    expect(
      screen.getByRole('link', {name: 'open entry overview'}),
    ).toHaveAttribute('href', '/projects/test-project/entries/entry-id')
  })

  it('prefetches the entry overview when the entry chip receives intent', async () => {
    await renderWithRouter(<ProjectFilesTable {...defaultProps} data={data} />)

    const user = userEvent.setup()
    const entryChip = screen.getByRole('link', {name: 'open entry overview'})
    await user.hover(entryChip)
    act(() => entryChip.focus())

    expect(mockPrefetchEntry).toHaveBeenNthCalledWith(1, 'entry-id')
    expect(mockPrefetchEntry).toHaveBeenNthCalledWith(2, 'entry-id')
  })

  describe('while the project is processing', () => {
    const processingProps = {
      ...defaultProps,
      data,
      project: {...defaultProps.project, process_running: true},
    }

    it('disables the entry chip and explains why', async () => {
      await renderWithRouter(<ProjectFilesTable {...processingProps} />)

      expect(
        screen.queryByRole('link', {name: 'open entry overview'}),
      ).toBeNull()
      const entryChip = screen.getByLabelText('open entry overview')
      expect(entryChip).toHaveClass('Mui-disabled')

      const user = userEvent.setup()
      await user.hover(entryChip.parentElement!)
      expect(await screen.findByRole('tooltip')).toHaveTextContent(
        entryLinkProcessingMessage,
      )
      expect(mockPrefetchEntry).not.toHaveBeenCalled()

      // Clicking the disabled chip does not open the file either
      await user.click(entryChip.parentElement!)
      expect(mockNavigate).not.toHaveBeenCalled()
    })

    it('disables the open entry menu item and explains why', async () => {
      await renderWithRouter(<ProjectFilesTable {...processingProps} />)

      const user = userEvent.setup()
      await openRowMenu(user)
      const openEntry = screen.getByRole('menuitem', {name: /open entry/i})
      expect(openEntry).toHaveAttribute('aria-disabled', 'true')
      expect(openEntry).toHaveTextContent(entryLinkProcessingMessage)
      expect(openEntry).not.toHaveAttribute('href')
    })
  })
})

describe('ProjectFilesTable – row actions menu', () => {
  const data = {
    'CHG.gz': {m_is: 'File', size: 10},
  } as unknown as DirectoryResponse

  it.each(['Rename', 'Move', 'Copy', 'Delete', 'Download'])(
    'closes the menu after selecting "%s"',
    async (label) => {
      const user = userEvent.setup()
      await renderWithRouter(
        <ProjectFilesTable {...defaultProps} data={data} />,
      )

      await clickRowMenuItem(user, label)

      await waitFor(() =>
        expect(screen.queryByRole('menu')).not.toBeInTheDocument(),
      )
    },
  )
})
