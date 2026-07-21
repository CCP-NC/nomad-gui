import {act, fireEvent, screen, waitFor} from '@testing-library/react'
import {describe, expect, it, vi} from 'vitest'

import {ApiError} from '../../../api/ApiProvider'
import {render} from '../../../utils/test.helper'
import FileReference from './FileReference'
import {createSelectMock} from './Reference.helper'

const mockNavigate = vi.fn()
vi.mock('@tanstack/react-router', async () => ({
  ...(await vi.importActual('@tanstack/react-router')),
  useNavigate: () => mockNavigate,
  useParams: () => ({projectId: 'testProjectId'}),
  Link: ({
    to,
    children,
    onClick,
  }: {
    to: string
    children: React.ReactNode
    onClick?: (event: React.MouseEvent<HTMLElement>) => void
  }) => (
    <a
      href={to}
      onClick={(event) => {
        event.preventDefault()
        onClick?.(event)
        window.history.pushState(null, '', to)
      }}
    >
      {children}
    </a>
  ),
}))

const mockUploadFiles = vi.fn().mockResolvedValue({})
vi.mock('../../../api/mutations', () => ({
  useFileUpload: (projectId: string) => ({
    mutateAsync: (args: {targetPath: string; [key: string]: unknown}) =>
      mockUploadFiles(projectId, `raw/${args.targetPath}`, args),
  }),
}))

vi.mock('../../project/useProjectAutoReprocess', () => ({
  useProjectAutoReprocess: () => [false, vi.fn()] as const,
}))

vi.mock('../../project/SelectFileFromProjectDialog', () => {
  return {
    default: () => <div>SelectFileFromProjectDialog</div>,
  }
})

const mockShowSnackbar = vi.fn()
vi.mock('../../snackbar/useSnackbar', () => ({
  useSnackbar: () => ({
    showSnackbar: mockShowSnackbar,
  }),
}))

let mockMainfilePath = 'lab/experiments/entry.archive.json'
vi.mock('../../../pages/entry/EntryContext', () => ({
  default: () => ({
    index: {
      entry: {
        mainfile_path: mockMainfilePath,
      },
    },
  }),
}))

describe('FileReference', () => {
  const testValue = './testFile.txt'

  createSelectMock('./testFile.png')

  it('uploads to raw/ when the mainfile is in the upload root', async () => {
    mockMainfilePath = 'entry.archive.json'
    render(<FileReference editable value={testValue} />)

    const file = new File(['test'], 'newFile.png', {type: 'image/png'})
    const dropzone = screen.getByRole('textbox').parentElement?.parentElement
    expect(dropzone).toBeDefined()

    if (dropzone) {
      fireEvent.drop(dropzone, {
        dataTransfer: {
          files: [file],
          types: ['Files'],
        },
      })
    }

    await waitFor(() => {
      expect(mockUploadFiles).toHaveBeenCalledWith(
        'testProjectId',
        'raw/',
        expect.objectContaining({
          files: [file],
        }),
      )
    })

    mockMainfilePath = 'lab/experiments/entry.archive.json'
  })

  it('hides select action button', () => {
    render(<FileReference editable value={testValue} />)
    expect(
      screen.queryByRole('button', {name: 'Select'}),
    ).not.toBeInTheDocument()
  })

  it('uploads a file on drop to the correct relative path', async () => {
    const handleChange = vi.fn()
    render(<FileReference editable value={testValue} onChange={handleChange} />)

    const file = new File(['test'], 'newFile.png', {type: 'image/png'})
    const dropzone = screen.getByRole('textbox').parentElement?.parentElement
    expect(dropzone).toBeDefined()

    if (dropzone) {
      fireEvent.drop(dropzone, {
        dataTransfer: {
          files: [file],
          types: ['Files'],
        },
      })
    }

    await waitFor(() => {
      // The path should be raw/lab/experiments based on mainfile_path: lab/experiments/entry.archive.json
      expect(mockUploadFiles).toHaveBeenCalledWith(
        'testProjectId',
        'raw/lab/experiments',
        expect.objectContaining({
          files: [file],
        }),
      )
    })

    expect(handleChange).toHaveBeenCalledWith('newFile.png')
  })

  it('shows overwrite dialog on conflict', async () => {
    const error = new ApiError(
      'The provided path already exists and overwrite_if_exists is set to False.',
      400,
    )
    mockUploadFiles.mockRejectedValueOnce(error)

    render(<FileReference editable value={testValue} />)

    const file = new File(['test'], 'existingFile.png', {type: 'image/png'})
    const dropzone = screen.getByRole('textbox').parentElement?.parentElement

    if (dropzone) {
      fireEvent.drop(dropzone, {
        dataTransfer: {
          files: [file],
          types: ['Files'],
        },
      })
    }

    // Check for "Overwrite file" dialog title
    await waitFor(() => {
      expect(screen.getByText(/Overwrite file/i)).toBeInTheDocument()
    })

    // Confirm overwrite
    mockUploadFiles.mockResolvedValueOnce({})
    fireEvent.click(screen.getByRole('button', {name: 'Overwrite'}))

    await waitFor(() => {
      expect(mockUploadFiles).toHaveBeenCalledWith(
        'testProjectId',
        'raw/lab/experiments',
        expect.objectContaining({
          overwriteIfExists: true,
        }),
      )
    })
  })

  it.each([
    ['./value', '/projects/testProjectId/files/./value'],
    ['/value', '/projects/testProjectId/files/value'],
  ])('shows the full-page link for %s when opened', (path, expectedHref) => {
    render(<FileReference value={path} editable />)
    act(() => fireEvent.click(screen.getByRole('button', {name: 'Open'})))
    expect(screen.getByRole('link', {name: 'Open full page'})).toHaveAttribute(
      'href',
      expectedHref,
    )
  })
})
