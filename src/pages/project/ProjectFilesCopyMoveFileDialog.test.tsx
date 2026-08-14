import '@testing-library/jest-dom'
import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import React, {type ComponentProps} from 'react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import ProjectFilesCopyMoveFileDialog from './ProjectFilesCopyMoveFileDialog'

const copyOrMoveMutateMock = vi.fn()
const setSelectedFolderMock = vi.fn()

let mockedSelectedFolder: string | null = null
let mockedIsPending = false

vi.mock('../../api/mutations', () => ({
  useCopyOrMoveFile: () => ({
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

vi.mock('../../components/misc/icons', () => ({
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

const setup = (mode: Props['mode'], props?: Partial<Props>) => {
  const user = userEvent.setup()
  const renderProps = {
    ...defaultProps,
    mode,
    ...props,
  } as unknown as Props

  render(<ProjectFilesCopyMoveFileDialog {...renderProps} />)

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
    it('renders the dialog content, name input and initial empty selection state', () => {
      setup('copy')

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

    it('pre-selects the file’s current folder as the initial destination', () => {
      setup('copy')

      expect(filesTreeProviderMock).toHaveBeenCalledWith(
        expect.objectContaining({initialSelectedFolder: 'folder-a'}),
      )
    })

    it('pre-selects the root folder when the file lives at the top level', () => {
      setup('copy', {
        rowToMove: {name: 'report.csv', path: 'report.csv'},
      } as unknown as Partial<Props>)

      expect(filesTreeProviderMock).toHaveBeenCalledWith(
        expect.objectContaining({initialSelectedFolder: '/'}),
      )
    })

    it('enables the copy button once a different destination folder is selected', () => {
      mockedSelectedFolder = 'target-folder'

      setup('copy')

      expect(
        screen.getByText(
          (_, element) =>
            element?.textContent?.replace(/\s+/g, ' ').trim() ===
            'Copy report.csv to target-folder as report.csv',
        ),
      ).toBeInTheDocument()

      expect(screen.getByRole('button', {name: 'Copy File'})).toBeEnabled()
    })

    it('enables the copy button and calls mutate with targetFolder "/" when root is selected as destination', async () => {
      mockedSelectedFolder = '/'

      const {user, props} = setup('copy')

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
        afterSuccess: props.onClose,
        filePath: 'folder-a/report.csv',
        targetFolder: '/',
        newFileName: 'report.csv',
      })
    })

    it('disables copy button when destination folder and name are both unchanged', () => {
      mockedSelectedFolder = 'folder-a'

      setup('copy')
      expect(screen.getByRole('button', {name: 'Copy File'})).toBeDisabled()
    })

    it('disables copy button when a root-level file is copied back to root with the same name', () => {
      mockedSelectedFolder = '/'

      setup('copy', {
        rowToMove: {name: 'report.csv', path: 'report.csv'},
      } as unknown as Partial<Props>)

      expect(screen.getByRole('button', {name: 'Copy File'})).toBeDisabled()
    })

    it('enables copy button when folder is unchanged but name differs', async () => {
      mockedSelectedFolder = 'folder-a'

      const {user} = setup('copy')
      const input = screen.getByDisplayValue('report.csv')
      await user.clear(input)
      await user.type(input, 'report-copy.csv')

      expect(screen.getByRole('button', {name: 'Copy File'})).toBeEnabled()
    })

    it('disables copy button when the name is cleared', async () => {
      mockedSelectedFolder = 'target-folder'

      const {user} = setup('copy')
      const input = screen.getByDisplayValue('report.csv')
      await user.clear(input)

      expect(screen.getByRole('button', {name: 'Copy File'})).toBeDisabled()
    })

    it('disables the copy button while the mutation is pending, even with a valid selection', () => {
      mockedSelectedFolder = 'target-folder'
      mockedIsPending = true

      setup('copy')

      expect(screen.getByRole('button', {name: 'Copy File'})).toBeDisabled()
    })

    it('calls copy mutate with expected payload when Copy File is clicked', async () => {
      mockedSelectedFolder = 'target-folder'

      const {user, props} = setup('copy')
      const input = screen.getByDisplayValue('report.csv')
      await user.clear(input)
      await user.type(input, 'report-copy.csv')

      await user.click(screen.getByRole('button', {name: 'Copy File'}))

      expect(copyOrMoveMutateMock).toHaveBeenCalledWith({
        mode: 'copy',
        afterSuccess: props.onClose,
        filePath: 'folder-a/report.csv',
        targetFolder: 'target-folder',
        newFileName: 'report-copy.csv',
      })
    })

    it('confirms the copy when Enter is pressed in the name input and the form is valid', async () => {
      mockedSelectedFolder = 'target-folder'

      const {user, props} = setup('copy')
      const input = screen.getByDisplayValue('report.csv')
      await user.clear(input)
      await user.type(input, 'report-copy.csv{Enter}')

      expect(copyOrMoveMutateMock).toHaveBeenCalledWith({
        mode: 'copy',
        afterSuccess: props.onClose,
        filePath: 'folder-a/report.csv',
        targetFolder: 'target-folder',
        newFileName: 'report-copy.csv',
      })
    })

    it('does not confirm on Enter when the form is invalid', async () => {
      mockedSelectedFolder = 'target-folder'

      const {user} = setup('copy')
      const input = screen.getByDisplayValue('report.csv')
      await user.clear(input)
      await user.type(input, '{Enter}')

      expect(copyOrMoveMutateMock).not.toHaveBeenCalled()
    })

    it('calls onCancel when cancel button is clicked', async () => {
      const {user, props} = setup('copy')

      await user.click(screen.getByRole('button', {name: 'Cancel'}))

      expect(props.onCancel).toHaveBeenCalledTimes(1)
    })

    it('shows an error and disables the copy button when the name contains a "/"', async () => {
      mockedSelectedFolder = 'target-folder'

      const {user} = setup('copy')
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

      const {user} = setup('copy')
      const input = screen.getByDisplayValue('report.csv')
      await user.clear(input)
      await user.type(input, 'path/report.csv{Enter}')

      expect(copyOrMoveMutateMock).not.toHaveBeenCalled()
    })
  })

  describe('move mode', () => {
    it('renders the dialog content and initial empty selection state', () => {
      setup('move')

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

    it('does not pre-select a destination folder for move mode', () => {
      setup('move')

      expect(filesTreeProviderMock).toHaveBeenCalledWith(
        expect.objectContaining({initialSelectedFolder: undefined}),
      )
    })

    it('shows from/to folders and enables move button when a different folder is selected', () => {
      mockedSelectedFolder = 'target-folder'

      setup('move')

      expect(
        screen.getByText(
          (_, element) =>
            element?.textContent?.replace(/\s+/g, ' ').trim() ===
            'Move report.csv to target-folder',
        ),
      ).toBeInTheDocument()

      expect(screen.getByRole('button', {name: 'Move File'})).toBeEnabled()
    })

    it('disables move button when selected folder equals current parent folder', () => {
      mockedSelectedFolder = 'folder-a'

      setup('move')
      expect(screen.getByRole('button', {name: 'Move File'})).toBeDisabled()
    })

    it('enables the move button and calls mutate with targetFolder "/" when root is selected as destination', async () => {
      mockedSelectedFolder = '/'

      const {user, props} = setup('move')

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
        afterSuccess: props.onClose,
        filePath: 'folder-a/report.csv',
        targetFolder: '/',
      })
    })

    it('disables move button when a root-level file is moved back to root', () => {
      mockedSelectedFolder = '/'

      setup('move', {
        rowToMove: {name: 'report.csv', path: 'report.csv'},
      } as unknown as Partial<Props>)

      expect(screen.getByRole('button', {name: 'Move File'})).toBeDisabled()
    })

    it('disables the move button while the mutation is pending, even with a valid selection', () => {
      mockedSelectedFolder = 'target-folder'
      mockedIsPending = true

      setup('move')

      expect(screen.getByRole('button', {name: 'Move File'})).toBeDisabled()
    })

    it('calls mutate with expected payload when Move File is clicked', async () => {
      mockedSelectedFolder = 'target-folder'

      const {user, props} = setup('move')

      await user.click(screen.getByRole('button', {name: 'Move File'}))

      expect(copyOrMoveMutateMock).toHaveBeenCalledWith({
        mode: 'move',
        afterSuccess: props.onClose,
        filePath: 'folder-a/report.csv',
        targetFolder: 'target-folder',
      })
    })

    it('calls onCancel when cancel button is clicked', async () => {
      const {user, props} = setup('move')

      await user.click(screen.getByRole('button', {name: 'Cancel'}))

      expect(props.onCancel).toHaveBeenCalledTimes(1)
    })
  })
})
