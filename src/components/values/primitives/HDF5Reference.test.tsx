import {
  fireEvent,
  screen,
  waitForElementToBeRemoved,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {describe, expect, it, vi} from 'vitest'

import {render} from '../../../utils/test.helper'
import HDF5Reference from './HDF5Reference'
import {parseHDF5Reference} from './HDF5Reference.utils'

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
        mockNavigate({to})
      }}
    >
      {children}
    </a>
  ),
}))

// The h5web based viewer cannot run in jsdom, so we only assert that it is
// rendered with the file and dataset that the reference points to.
const mockHDF5FileViewer = vi.fn()
vi.mock('../../fileviewer/HDF5FileViewer', () => ({
  default: (props: Record<string, unknown>) => {
    mockHDF5FileViewer(props)
    return <div data-testid='hdf5-file-viewer' />
  },
}))

const testValue = 'data.h5#/entry/data/value'

describe('parseHDF5Reference', () => {
  it('parses a reference that is relative to the current upload', () => {
    expect(parseHDF5Reference('data.h5#/entry/data/value')).toEqual({
      filePath: 'data.h5',
      datasetPath: '/entry/data/value',
    })
  })

  it('parses a reference into another upload', () => {
    expect(
      parseHDF5Reference(
        '/uploads/otherUpload/raw/sub/dir/data.h5#group/field',
      ),
    ).toEqual({
      uploadId: 'otherUpload',
      source: 'raw',
      filePath: 'sub/dir/data.h5',
      datasetPath: '/group/field',
    })
  })

  it('parses an absolute upload url', () => {
    expect(
      parseHDF5Reference(
        'https://nomad-lab.eu/api/v1/uploads/otherUpload/archive/data.h5#/value',
      ),
    ).toEqual({
      uploadId: 'otherUpload',
      source: 'archive',
      filePath: 'data.h5',
      datasetPath: '/value',
    })
  })

  it('makes the dataset path absolute', () => {
    expect(parseHDF5Reference('data.h5#entry/value')?.datasetPath).toBe(
      '/entry/value',
    )
  })

  it('strips leading slashes from a plain file path', () => {
    expect(parseHDF5Reference('/data.h5#/value')?.filePath).toBe('data.h5')
  })

  it.each([
    ['undefined', undefined],
    ['an empty value', ''],
    ['a value without a dataset separator', 'data.h5'],
    ['a value without a file', '#/entry/value'],
    ['a value without a dataset', 'data.h5#'],
  ])('returns undefined for %s', (_description, value) => {
    expect(parseHDF5Reference(value)).toBeUndefined()
  })
})

describe('HDF5Reference', () => {
  describe('editable', () => {
    it('shows the reference path in an editable input', () => {
      render(<HDF5Reference editable value={testValue} />)
      expect(screen.getByRole('textbox')).toHaveValue(testValue)
    })

    it('calls onChange when the path is edited manually', async () => {
      const user = userEvent.setup()
      const handleChange = vi.fn()
      render(
        <HDF5Reference editable value={testValue} onChange={handleChange} />,
      )

      const input = screen.getByRole('textbox')
      await user.clear(input)
      await user.type(input, 'other.h5#/other/value{enter}')

      expect(handleChange).toHaveBeenCalledWith('other.h5#/other/value')
    })

    it('previews the referenced dataset in a drawer', () => {
      render(<HDF5Reference editable value={testValue} />)
      expect(screen.queryByTestId('hdf5-file-viewer')).not.toBeInTheDocument()

      fireEvent.click(screen.getByRole('button', {name: 'Open'}))

      expect(screen.getByTestId('hdf5-file-viewer')).toBeInTheDocument()
      expect(mockHDF5FileViewer).toHaveBeenCalledWith(
        expect.objectContaining({
          file: 'raw/data.h5',
          projectId: 'testProjectId',
          initialPath: '/entry/data/value',
        }),
      )
      expect(
        screen.getByRole('link', {name: 'Open full page'}),
      ).toHaveAttribute('href', '/projects/testProjectId/files/data.h5')
    })

    it('previews the dataset of the upload the reference points to', () => {
      render(
        <HDF5Reference
          editable
          value='/uploads/otherUpload/raw/sub/data.h5#/value'
        />,
      )
      fireEvent.click(screen.getByRole('button', {name: 'Open'}))

      expect(mockHDF5FileViewer).toHaveBeenCalledWith(
        expect.objectContaining({
          file: 'raw/sub/data.h5',
          projectId: 'otherUpload',
          source: 'raw',
          initialPath: '/value',
        }),
      )
      expect(
        screen.getByRole('link', {name: 'Open full page'}),
      ).toHaveAttribute('href', '/projects/otherUpload/files/sub/data.h5')
    })

    it('previews an archive dataset reference with entry entity', () => {
      render(
        <HDF5Reference
          editable
          value='/uploads/otherUpload/archive/entry123#/data/my_section/value'
        />,
      )
      fireEvent.click(screen.getByRole('button', {name: 'Open'}))

      expect(mockHDF5FileViewer).toHaveBeenCalledWith(
        expect.objectContaining({
          file: 'raw/entry123',
          projectId: 'otherUpload',
          source: 'archive',
          initialPath: '/data/my_section/value',
        }),
      )
      expect(
        screen.getByRole('link', {name: 'Open full page'}),
      ).toHaveAttribute(
        'href',
        '/projects/otherUpload/entries/entry123/archive/data/my_section/value',
      )
    })

    it('previews the edited path even before it is saved', async () => {
      const user = userEvent.setup()
      render(<HDF5Reference editable value={testValue} />)

      const input = screen.getByRole('textbox')
      await user.clear(input)
      // Submitting the input only reports the new path, the archive value is
      // updated asynchronously and is still the old one at this point.
      await user.type(input, 'edited.h5#/edited/value{enter}')
      fireEvent.click(screen.getByRole('button', {name: 'Open'}))

      expect(mockHDF5FileViewer).toHaveBeenCalledWith(
        expect.objectContaining({
          file: 'raw/edited.h5',
          initialPath: '/edited/value',
        }),
      )
    })

    it('explains that a malformed reference cannot be previewed', () => {
      render(<HDF5Reference editable value='data.h5' />)
      fireEvent.click(screen.getByRole('button', {name: 'Open'}))

      expect(screen.queryByTestId('hdf5-file-viewer')).not.toBeInTheDocument()
      expect(
        screen.getByText(/is not a valid HDF5 reference/),
      ).toBeInTheDocument()
    })

    it('disables the preview button without a value', () => {
      render(<HDF5Reference editable value={undefined} />)
      expect(screen.getByRole('button', {name: 'Open'})).toBeDisabled()
    })
  })

  describe('read-only', () => {
    it('renders the path as a link to the referenced file', () => {
      render(<HDF5Reference value={testValue} />)

      const link = screen.getByRole('link', {name: testValue})
      expect(link).toHaveAttribute(
        'href',
        '/projects/testProjectId/files/data.h5',
      )
    })

    it('opens the drawer instead of navigating when the link is clicked', () => {
      render(<HDF5Reference value={testValue} />)

      fireEvent.click(screen.getByRole('link', {name: testValue}))

      expect(mockNavigate).not.toHaveBeenCalled()
      expect(screen.getByTestId('hdf5-file-viewer')).toBeInTheDocument()
      expect(mockHDF5FileViewer).toHaveBeenCalledWith(
        expect.objectContaining({
          file: 'raw/data.h5',
          initialPath: '/entry/data/value',
        }),
      )
    })

    it('closes the drawer again', async () => {
      render(<HDF5Reference value={testValue} />)

      fireEvent.click(screen.getByRole('link', {name: testValue}))
      fireEvent.click(screen.getByRole('button', {name: 'Close drawer'}))

      await waitForElementToBeRemoved(() =>
        screen.queryByTestId('hdf5-file-viewer'),
      )
    })
  })
})
