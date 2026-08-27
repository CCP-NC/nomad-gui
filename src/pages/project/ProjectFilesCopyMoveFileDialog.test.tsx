import '@testing-library/jest-dom'
import {screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import React, {type ComponentProps} from 'react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {renderWithRouter} from '../../utils/test.helper'
import ProjectFilesCopyMoveFileDialog from './ProjectFilesCopyMoveFileDialog'

const copyOrMoveMutateMock = vi.fn()
const setSelectedFolderMock = vi.fn()

let mockedSelectedFolder: string | null = null
let mockedIsPending = false

vi.mock('../../api/mutations', () => ({
  useCopyOrMoveFileOrFolder: () => ({
    mutate: copyOrMoveMutateMock,
    isPending: mockedIsPending,
  }),
}))

vi.mock('../../components/page/useFilesTree', () => ({
  default: () => ({
    selectedFolder: mockedSelectedFolder,
    setSelectedFolder: setSelectedFolderMock,
  }),
}))

vi.mock('../../components/page/FilesTree', () => ({
  FilesTreeInner: ({hideHeader}: {hideHeader?: boolean}) => (
    <div data-testid='files-tree-inner'>
      mock-files-tree-{String(hideHeader)}
    </div>
  ),
}))

const filesTreeProviderMock = vi.fn()
vi.mock('../../components/page/FilesTreeProvider', () => ({
  default: ({
    children,
    ...props
  }: React.PropsWithChildren<{initialSelectedFolder?: string}>) => {
    filesTreeProviderMock(props)
    return <div data-testid='files-tree-provider'>{children}</div>
  },
}))

vi.mock('../../components/misc/icons', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../components/misc/icons')>()),
  DirectoryIcon: () => <span data-testid='directory-icon'>dir-icon</span>,
  FileIcon: () => <span data-testid='file-icon'>file-icon</span>,
  OpenIcon: () => <span data-testid='open-icon'>open-icon</span>,
}))

type Props = ComponentProps<typeof ProjectFilesCopyMoveFileDialog>

const defaultProps = {
  uploadId: 'upload-123',
  onCancel: vi.fn(),
  onClose: vi.fn(),
  rowToMove: {
    name: 'report.csv',
    path: 'folder-a/report.csv',
  },
} as unknown as Omit<Props, 'mode'>

const setup = async (mode: Props['mode'], props?: Partial<Props>) => {
  const user = userEvent.setup()
  const renderProps = {
    ...defaultProps,
    mode,
    ...props,
  } as unknown as Props

  await renderWithRouter(<ProjectFilesCopyMoveFileDialog {...renderProps} />)

  return {
    user,
    props: renderProps,
  }
}

describe('ProjectFilesCopyMoveFileDialog', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockedSelectedFolder = null
    mockedIsPending = false
  })

  describe('copy mode', () => {
    it('renders the dialog content, name input and initial empty selection state', async () => {
      await setup('copy')

      expect(screen.getByText('Copy file')).toBeInTheDocument()
      expect(
        screen.getByText('Choose a destination folder for'),
      ).toBeInTheDocument()
      expect(screen.getByText('report.csv')).toBeInTheDocument()
      expect(
        screen.getByText('Select a destination folder above.'),
      ).toBeInTheDocument()

      expect(screen.getByTestId('files-tree-inner')).toBeInTheDocument()
      expect(screen.getByDisplayValue('report.csv')).toBeInTheDocument()
      expect(screen.getByRole('button', {name: 'Copy File'})).toBeDisabled()
    })

    it('pre-selects the file’s current folder as the initial destination', async () => {
      await setup('copy')

      expect(filesTreeProviderMock).toHaveBeenCalledWith(
        expect.objectContaining({initialSelectedFolder: 'folder-a'}),
      )
    })

    it('pre-selects the root folder when the file lives at the top level', async () => {
      await setup('copy', {
        rowToMove: {name: 'report.csv', path: 'report.csv'},
      } as unknown as Partial<Props>)

      expect(filesTreeProviderMock).toHaveBeenCalledWith(
        expect.objectContaining({initialSelectedFolder: '/'}),
      )
    })

    it('enables the copy button once a different destination folder is selected', async () => {
      mockedSelectedFolder = 'target-folder'

      await setup('copy')

      expect(
        screen.getByText(
          (_, element) =>
            element?.textContent?.replace(/\s+/g, ' ').trim() ===
            'Copy report.csv to target-folder as report.csv',
        ),
      ).toBeInTheDocument()

      expect(screen.getByRole('button', {name: 'Copy File'})).toBeEnabled()
    })

    it('enables the copy button and calls mutate with targetPath "/" when root is selected as destination', async () => {
      mockedSelectedFolder = '/'

      const {user, props} = await setup('copy')

      expect(
        screen.getByText(
          (_, element) =>
            element?.textContent?.replace(/\s+/g, ' ').trim() ===
            'Copy report.csv to / as report.csv',
        ),
      ).toBeInTheDocument()
      expect(screen.getByRole('button', {name: 'Copy File'})).toBeEnabled()

      await user.click(screen.getByRole('button', {name: 'Copy File'}))

      expect(copyOrMoveMutateMock).toHaveBeenCalledWith({
        mode: 'copy',
        isFolder: false,
        afterSuccess: props.onClose,
        path: 'folder-a/report.csv',
        targetPath: '/',
        newName: 'report.csv',
      })
    })

    it('disables copy button when destination folder and name are both unchanged', async () => {
      mockedSelectedFolder = 'folder-a'

      await setup('copy')
      expect(screen.getByRole('button', {name: 'Copy File'})).toBeDisabled()
    })

    it('disables copy button when a root-level file is copied back to root with the same name', async () => {
      mockedSelectedFolder = '/'

      await setup('copy', {
        rowToMove: {name: 'report.csv', path: 'report.csv'},
      } as unknown as Partial<Props>)

      expect(screen.getByRole('button', {name: 'Copy File'})).toBeDisabled()
    })

    it('enables copy button when folder is unchanged but name differs', async () => {
      mockedSelectedFolder = 'folder-a'

      const {user} = await setup('copy')
      const input = screen.getByDisplayValue('report.csv')
      await user.clear(input)
      await user.type(input, 'report-copy.csv')

      expect(screen.getByRole('button', {name: 'Copy File'})).toBeEnabled()
    })

    it('disables copy button when the name is cleared', async () => {
      mockedSelectedFolder = 'target-folder'

      const {user} = await setup('copy')
      const input = screen.getByDisplayValue('report.csv')
      await user.clear(input)

      expect(screen.getByRole('button', {name: 'Copy File'})).toBeDisabled()
    })

    it('disables the copy button while the mutation is pending, even with a valid selection', async () => {
      mockedSelectedFolder = 'target-folder'
      mockedIsPending = true

      await setup('copy')

      expect(screen.getByRole('button', {name: 'Copy File'})).toBeDisabled()
    })

    it('calls copy mutate with expected payload when Copy File is clicked', async () => {
      mockedSelectedFolder = 'target-folder'

      const {user, props} = await setup('copy')
      const input = screen.getByDisplayValue('report.csv')
      await user.clear(input)
      await user.type(input, 'report-copy.csv')

      await user.click(screen.getByRole('button', {name: 'Copy File'}))

      expect(copyOrMoveMutateMock).toHaveBeenCalledWith({
        mode: 'copy',
        isFolder: false,
        afterSuccess: props.onClose,
        path: 'folder-a/report.csv',
        targetPath: 'target-folder',
        newName: 'report-copy.csv',
      })
    })

    it('confirms the copy when Enter is pressed in the name input and the form is valid', async () => {
      mockedSelectedFolder = 'target-folder'

      const {user, props} = await setup('copy')
      const input = screen.getByDisplayValue('report.csv')
      await user.clear(input)
      await user.type(input, 'report-copy.csv{Enter}')

      expect(copyOrMoveMutateMock).toHaveBeenCalledWith({
        mode: 'copy',
        isFolder: false,
        afterSuccess: props.onClose,
        path: 'folder-a/report.csv',
        targetPath: 'target-folder',
        newName: 'report-copy.csv',
      })
    })

    it('does not confirm on Enter when the form is invalid', async () => {
      mockedSelectedFolder = 'target-folder'

      const {user} = await setup('copy')
      const input = screen.getByDisplayValue('report.csv')
      await user.clear(input)
      await user.type(input, '{Enter}')

      expect(copyOrMoveMutateMock).not.toHaveBeenCalled()
    })

    it('calls onCancel when cancel button is clicked', async () => {
      const {user, props} = await setup('copy')

      await user.click(screen.getByRole('button', {name: 'Cancel'}))

      expect(props.onCancel).toHaveBeenCalledTimes(1)
    })

    it('shows an error and disables the copy button when the name contains a "/"', async () => {
      mockedSelectedFolder = 'target-folder'

      const {user} = await setup('copy')
      const input = screen.getByDisplayValue('report.csv')
      await user.clear(input)
      await user.type(input, 'path/report.csv')

      expect(
        screen.getByText('Filename must not contain "/".'),
      ).toBeInTheDocument()
      expect(screen.getByRole('button', {name: 'Copy File'})).toBeDisabled()
    })

    it('does not confirm on Enter when the name is invalid', async () => {
      mockedSelectedFolder = 'target-folder'

      const {user} = await setup('copy')
      const input = screen.getByDisplayValue('report.csv')
      await user.clear(input)
      await user.type(input, 'path/report.csv{Enter}')

      expect(copyOrMoveMutateMock).not.toHaveBeenCalled()
    })

    it('renders folder-specific title and button label when copying a folder', async () => {
      await setup('copy', {
        rowToMove: {
          name: 'my-folder',
          path: 'folder-a/my-folder',
          m_is: 'Directory',
        },
      } as unknown as Partial<Props>)

      expect(screen.getByText('Copy folder')).toBeInTheDocument()
      expect(
        screen.getByRole('button', {name: 'Copy Folder'}),
      ).toBeInTheDocument()
    })

    it('calls copy mutate with expected payload when copying a folder', async () => {
      mockedSelectedFolder = 'target-folder'

      const {user, props} = await setup('copy', {
        rowToMove: {
          name: 'my-folder',
          path: 'folder-a/my-folder',
          m_is: 'Directory',
        },
      } as unknown as Partial<Props>)

      await user.click(screen.getByRole('button', {name: 'Copy Folder'}))

      expect(copyOrMoveMutateMock).toHaveBeenCalledWith({
        mode: 'copy',
        isFolder: true,
        afterSuccess: props.onClose,
        path: 'folder-a/my-folder',
        targetPath: 'target-folder',
        newName: 'my-folder',
      })
    })

    // Directory rows returned by the graph API never have a `path` (see
    // `getRowPath` in `utils/filePaths.ts`), unlike file rows. The dialog
    // must reconstruct it from the folder currently being browsed (here the
    // root, since the test router has no `_splat` route param) instead of
    // sending `path: undefined` to the backend.
    it('reconstructs the source path from the current folder when copying a folder row with no path', async () => {
      mockedSelectedFolder = 'target-folder'

      const {user, props} = await setup('copy', {
        rowToMove: {
          name: 'my-folder',
          m_is: 'Directory',
        },
      } as unknown as Partial<Props>)

      expect(filesTreeProviderMock).toHaveBeenCalledWith(
        expect.objectContaining({
          path: 'my-folder',
          initialFilePath: 'my-folder',
        }),
      )

      await user.click(screen.getByRole('button', {name: 'Copy Folder'}))

      expect(copyOrMoveMutateMock).toHaveBeenCalledWith({
        mode: 'copy',
        isFolder: true,
        afterSuccess: props.onClose,
        path: 'my-folder',
        targetPath: 'target-folder',
        newName: 'my-folder',
      })
    })
  })

  describe('move mode', () => {
    it('renders the dialog content and initial empty selection state', async () => {
      await setup('move')

      expect(screen.getByText('Move file')).toBeInTheDocument()
      expect(
        screen.getByText('Choose a destination folder for'),
      ).toBeInTheDocument()
      expect(screen.getByText('report.csv')).toBeInTheDocument()
      expect(
        screen.getByText('Select a destination folder above.'),
      ).toBeInTheDocument()

      expect(screen.getByTestId('files-tree-inner')).toBeInTheDocument()
      expect(screen.getByRole('button', {name: 'Move File'})).toBeDisabled()
    })

    it('does not pre-select a destination folder for move mode', async () => {
      await setup('move')

      expect(filesTreeProviderMock).toHaveBeenCalledWith(
        expect.objectContaining({initialSelectedFolder: undefined}),
      )
    })

    it('shows from/to folders and enables move button when a different folder is selected', async () => {
      mockedSelectedFolder = 'target-folder'

      await setup('move')

      expect(
        screen.getByText(
          (_, element) =>
            element?.textContent?.replace(/\s+/g, ' ').trim() ===
            'Move report.csv to target-folder',
        ),
      ).toBeInTheDocument()

      expect(screen.getByRole('button', {name: 'Move File'})).toBeEnabled()
    })

    it('disables move button when selected folder equals current parent folder', async () => {
      mockedSelectedFolder = 'folder-a'

      await setup('move')
      expect(screen.getByRole('button', {name: 'Move File'})).toBeDisabled()
    })

    it('enables the move button and calls mutate with targetPath "/" when root is selected as destination', async () => {
      mockedSelectedFolder = '/'

      const {user, props} = await setup('move')

      expect(
        screen.getByText(
          (_, element) =>
            element?.textContent?.replace(/\s+/g, ' ').trim() ===
            'Move report.csv to /',
        ),
      ).toBeInTheDocument()
      expect(screen.getByRole('button', {name: 'Move File'})).toBeEnabled()

      await user.click(screen.getByRole('button', {name: 'Move File'}))

      expect(copyOrMoveMutateMock).toHaveBeenCalledWith({
        mode: 'move',
        isFolder: false,
        afterSuccess: props.onClose,
        path: 'folder-a/report.csv',
        targetPath: '/',
      })
    })

    it('disables move button when a root-level file is moved back to root', async () => {
      mockedSelectedFolder = '/'

      await setup('move', {
        rowToMove: {name: 'report.csv', path: 'report.csv'},
      } as unknown as Partial<Props>)

      expect(screen.getByRole('button', {name: 'Move File'})).toBeDisabled()
    })

    it('disables the move button while the mutation is pending, even with a valid selection', async () => {
      mockedSelectedFolder = 'target-folder'
      mockedIsPending = true

      await setup('move')

      expect(screen.getByRole('button', {name: 'Move File'})).toBeDisabled()
    })

    it('calls mutate with expected payload when Move File is clicked', async () => {
      mockedSelectedFolder = 'target-folder'

      const {user, props} = await setup('move')

      await user.click(screen.getByRole('button', {name: 'Move File'}))

      expect(copyOrMoveMutateMock).toHaveBeenCalledWith({
        mode: 'move',
        isFolder: false,
        afterSuccess: props.onClose,
        path: 'folder-a/report.csv',
        targetPath: 'target-folder',
      })
    })

    it('calls onCancel when cancel button is clicked', async () => {
      const {user, props} = await setup('move')

      await user.click(screen.getByRole('button', {name: 'Cancel'}))

      expect(props.onCancel).toHaveBeenCalledTimes(1)
    })

    it('renders folder-specific title and button label when moving a folder', async () => {
      await setup('move', {
        rowToMove: {
          name: 'my-folder',
          path: 'folder-a/my-folder',
          m_is: 'Directory',
        },
      } as unknown as Partial<Props>)

      expect(screen.getByText('Move folder')).toBeInTheDocument()
      expect(
        screen.getByRole('button', {name: 'Move Folder'}),
      ).toBeInTheDocument()
    })

    it('calls move mutate with expected payload when moving a folder', async () => {
      mockedSelectedFolder = 'target-folder'

      const {user, props} = await setup('move', {
        rowToMove: {
          name: 'my-folder',
          path: 'folder-a/my-folder',
          m_is: 'Directory',
        },
      } as unknown as Partial<Props>)

      await user.click(screen.getByRole('button', {name: 'Move Folder'}))

      expect(copyOrMoveMutateMock).toHaveBeenCalledWith({
        mode: 'move',
        isFolder: true,
        afterSuccess: props.onClose,
        path: 'folder-a/my-folder',
        targetPath: 'target-folder',
      })
    })

    // See the equivalent copy-mode test above for why this matters: directory
    // rows have no `path` of their own and it must be reconstructed.
    it('reconstructs the source path from the current folder when moving a folder row with no path', async () => {
      mockedSelectedFolder = 'target-folder'

      const {user, props} = await setup('move', {
        rowToMove: {
          name: 'my-folder',
          m_is: 'Directory',
        },
      } as unknown as Partial<Props>)

      expect(filesTreeProviderMock).toHaveBeenCalledWith(
        expect.objectContaining({
          path: 'my-folder',
          initialFilePath: 'my-folder',
        }),
      )

      await user.click(screen.getByRole('button', {name: 'Move Folder'}))

      expect(copyOrMoveMutateMock).toHaveBeenCalledWith({
        mode: 'move',
        isFolder: true,
        afterSuccess: props.onClose,
        path: 'my-folder',
        targetPath: 'target-folder',
      })
    })
  })
})
