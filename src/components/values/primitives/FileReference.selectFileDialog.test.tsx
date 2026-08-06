import {screen, waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {Suspense} from 'react'
import {describe, expect, it, vi} from 'vitest'

import {render} from '../../../utils/test.helper'
import FileReference from './FileReference'
import {createSelectMock} from './Reference.helper'

// Unlike FileReference.test.tsx, this suite does NOT mock away
// SelectFileFromProjectDialog/FilesTreeProvider/FilesTree. It exercises the
// real "select a file from the project" dialog end to end, because the bug
// this guards against only shows up in the real component tree: clicking
// inside the dialog focuses an element, that focus bubbles (React's onFocus
// behaves like `focusin`, so it bubbles through portals too) to the
// surrounding DropZone's onFocus handler, which updates react-dropzone's
// internal state and re-renders FileReference. If the dialog element isn't
// referentially stable across that re-render, FilesTreeProvider remounts
// mid-click, detaching the clicked DOM node before its click handler runs -
// so every click inside the dialog is silently swallowed.

vi.mock('@tanstack/react-router', async () => ({
  ...(await vi.importActual('@tanstack/react-router')),
  useNavigate: () => vi.fn(),
  useParams: () => ({projectId: 'project-123'}),
  Link: ({to, children}: {to: string; children: React.ReactNode}) => (
    <a href={to}>{children}</a>
  ),
}))

vi.mock('../../../api/mutations', () => ({
  useFileUpload: () => ({mutateAsync: vi.fn()}),
}))

vi.mock('../../project/useProjectAutoReprocess', () => ({
  useProjectAutoReprocess: () => [false, vi.fn()] as const,
}))

vi.mock('../../snackbar/useSnackbar', () => ({
  useSnackbar: () => ({showSnackbar: vi.fn()}),
}))

vi.mock('../../../pages/entry/EntryContext', () => ({
  default: () => ({index: {entry: {mainfile_path: 'entry.archive.json'}}}),
}))

const STABLE_API = {}
vi.mock('../../../api/useApi', () => ({
  default: () => STABLE_API,
}))

vi.mock('../../../api/queries', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../../api/queries')>()
  return {
    ...actual,
    getProjectFilesOptions: () => ({
      queryKey: ['project-files-test'],
      queryFn: async () => ({
        uploads: {
          'project-123': {
            files: {
              m_is: 'Directory',
              m_response: {pagination: {page: 1, page_size: 20, total: 1}},
              'folder-a': {
                m_is: 'Directory',
                'file1.txt': {m_is: 'File', path: 'folder-a/file1.txt'},
              },
            },
          },
        },
      }),
    }),
  }
})

describe('FileReference select-file dialog', () => {
  createSelectMock('./testFile.png')

  it('selecting a file via the real dialog updates the value, surviving the DropZone re-render triggered by focus', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    render(
      <Suspense fallback={<div>loading...</div>}>
        <FileReference editable value='./existing.txt' onChange={onChange} />
      </Suspense>,
    )

    await user.click(
      screen.getByRole('button', {name: 'Select a file from the project'}),
    )

    await waitFor(() =>
      expect(
        screen.getByText('Select a file from the project'),
      ).toBeInTheDocument(),
    )

    await waitFor(() =>
      expect(screen.getByText('folder-a')).toBeInTheDocument(),
    )

    await user.click(screen.getByRole('button', {name: 'Expand item'}))

    await waitFor(() =>
      expect(screen.getByText('file1.txt')).toBeInTheDocument(),
    )

    await user.click(screen.getByText('file1.txt'))

    await waitFor(() =>
      expect(screen.getByRole('button', {name: /^accept$/i})).toBeEnabled(),
    )

    await user.click(screen.getByRole('button', {name: /^accept$/i}))

    expect(onChange).toHaveBeenCalledWith('folder-a/file1.txt')
  })
})
