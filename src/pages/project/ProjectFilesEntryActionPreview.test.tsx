import {screen} from '@testing-library/react'
import {vi} from 'vitest'

import {renderWithRouter} from '../../utils/test.helper'
import ProjectFilesEntryActionPreview from './ProjectFilesEntryActionPreview'

vi.mock('../../hooks/useEntryReferences', () => ({
  default: (entryIds: string[]) => {
    if (entryIds.length === 0) return []
    return [
      {
        main_author: {name: 'user', user_id: 'abc'},
        mainfile: 'reference0.yaml',
        name: 'reference0.yaml',
        upload_id: 'up_0',
        upload_name: 'ref0',
      },
      {
        main_author: {name: 'user', user_id: 'abc'},
        mainfile: 'reference1.yaml',
        name: 'reference1.yaml',
        upload_id: 'up_0',
        upload_name: 'ref0',
      },
    ]
  },
}))

describe('ProjectFilesEntryActionPreview', () => {
  const rows = [
    {name: 'hey', size: 123, m_is: 'File' as unknown as undefined},
    {name: 'file0', size: 123},
    {
      name: 'entry1.yaml',
      size: 123,
      entry: {entry_id: 'entry1', upload_id: 'upload_1'},
      path: 'entry1.yaml',
    },
  ]

  it('renders null if mode is "show-entries" and entries are empty', async () => {
    await renderWithRouter(
      <ProjectFilesEntryActionPreview
        rows={[]}
        title='Test Title'
        mode='show-entries'
      />,
    )
    expect(screen.queryByText('Test Title')).toBeNull()
  })

  it('renders null if mode is "show-references" and useEntryReferences returns an empty array', async () => {
    await renderWithRouter(
      <ProjectFilesEntryActionPreview
        rows={[]}
        title='Test Title'
        mode='show-references'
      />,
    )
    expect(screen.queryByText('Test Title')).toBeNull()
  })

  it('renders entries when mode is "show-entries"', async () => {
    await renderWithRouter(
      <ProjectFilesEntryActionPreview
        rows={rows}
        title='Test Title'
        mode='show-entries'
      />,
    )
    expect(screen.getByText('Test Title')).toBeInTheDocument()
    expect(screen.getByText('entry1.yaml')).toBeInTheDocument()
    expect(screen.getByText('upload_1')).toBeInTheDocument()
  })

  it('renders references when mode is "show-references"', async () => {
    await renderWithRouter(
      <ProjectFilesEntryActionPreview
        rows={rows}
        title='Test Title'
        mode='show-references'
      />,
    )
    expect(screen.getByText('Test Title')).toBeInTheDocument()
    expect(screen.getByText('reference0.yaml')).toBeInTheDocument()
    expect(screen.getByText('reference1.yaml')).toBeInTheDocument()
    expect(screen.queryAllByText('up_0')).toHaveLength(2)
  })
})
