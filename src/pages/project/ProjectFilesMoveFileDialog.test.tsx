import '@testing-library/jest-dom'
import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import React, {type ComponentProps} from 'react'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import ProjectFilesMoveFile from './ProjectFilesMoveFileDialog'

const mutateMock = vi.fn()
const setSelectedFolderMock = vi.fn()

let mockedSelectedFolder: string | null = null

vi.mock('../../api/mutations', () => ({
  useMoveFile: () => ({
    mutate: mutateMock,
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

vi.mock('../../components/page/FilesTreeProvider', () => ({
  default: ({children}: React.PropsWithChildren) => (
    <div data-testid='files-tree-provider'>{children}</div>
  ),
}))

vi.mock('../../components/misc/icons', () => ({
  DirectoryIcon: () => <span data-testid='directory-icon'>dir-icon</span>,
  FileIcon: () => <span data-testid='file-icon'>file-icon</span>,
  OpenIcon: () => <span data-testid='open-icon'>open-icon</span>,
}))

vi.mock('./ProjectFilesEntryActionPreview', () => ({
  default: ({title}: {title: string}) => (
    <div data-testid='action-preview'>{title}</div>
  ),
}))

type Props = ComponentProps<typeof ProjectFilesMoveFile>

const defaultProps = {
  uploadId: 'upload-123',
  onCancel: vi.fn(),
  onClose: vi.fn(),
  rowToMove: {
    name: 'report.csv',
    path: 'folder-a/report.csv',
  },
} as unknown as Props

const setup = (props?: Partial<Props>) => {
  const user = userEvent.setup()
  const renderProps = {
    ...defaultProps,
    ...props,
  } as unknown as Props

  render(<ProjectFilesMoveFile {...renderProps} />)

  return {
    user,
    props: renderProps,
  }
}

describe('ProjectFilesMoveFile', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockedSelectedFolder = null
  })

  it('renders the dialog content and initial empty selection state', () => {
    setup()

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

  it('shows from/to folders and enables move button when a different folder is selected', () => {
    mockedSelectedFolder = '/target-folder'

    setup()

    expect(
      screen.getByText(
        (_, element) =>
          element?.textContent?.replace(/\s+/g, ' ').trim() ===
          'Move report.csv to /target-folder',
      ),
    ).toBeInTheDocument()

    expect(screen.getByRole('button', {name: 'Move File'})).toBeEnabled()
  })

  it('disables move button when selected folder equals current parent folder', () => {
    mockedSelectedFolder = 'folder-a'

    setup()
    expect(screen.getByRole('button', {name: 'Move File'})).toBeDisabled()
  })

  it('calls mutate with expected payload when Move File is clicked', async () => {
    mockedSelectedFolder = '/target-folder'

    const {user, props} = setup()

    await user.click(screen.getByRole('button', {name: 'Move File'}))

    expect(mutateMock).toHaveBeenCalledWith({
      afterSuccess: props.onClose,
      filePath: 'folder-a/report.csv',
      targetFolder: '/target-folder',
    })
  })

  it('calls onCancel when cancel button is clicked', async () => {
    const {user, props} = setup()

    await user.click(screen.getByRole('button', {name: 'Cancel'}))

    expect(props.onCancel).toHaveBeenCalledTimes(1)
  })
})
